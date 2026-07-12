'use server'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
}

// Every admin action re-verifies admin status server-side — the client UI
// being hidden is convenience, not security.
async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle()
  return data ? supabase : null
}

export type CurtainMode = 'maintenance' | 'coming_soon'

export async function setMaintenance(enabled: boolean, message: string, mode: CurtainMode = 'maintenance'): Promise<{ ok?: true; error?: string }> {
  const supabase = await requireAdmin()
  if (!supabase) return { error: 'Unauthorized' }

  // Fresh bypass token on every save; the setting stores only its hash
  const rawToken = crypto.randomUUID()
  const bypass_hash = enabled ? await sha256Hex(rawToken) : null

  const { error } = await supabase.from('app_settings').upsert({
    key: 'maintenance',
    value: { enabled, mode, message: message.trim() || null, bypass_hash },
    updated_at: new Date().toISOString(),
  })
  if (error) return { error: 'Failed to save — did you run the admin migration?' }

  const cookieStore = await cookies()
  if (enabled) {
    // The admin keeps browsing the real site while visitors see the curtain
    cookieStore.set('mnt_bypass', rawToken, {
      httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7,
    })
  } else {
    cookieStore.delete('mnt_bypass')
  }
  return { ok: true }
}

// Re-issue the bypass token and hand the cookie to the current admin browser.
// Called when an admin opens /admin while maintenance is already on.
export async function ensureBypass(): Promise<{ ok?: true; error?: string }> {
  const supabase = await requireAdmin()
  if (!supabase) return { error: 'Unauthorized' }

  const { data } = await supabase.from('app_settings').select('value').eq('key', 'maintenance').maybeSingle()
  const value = (data?.value ?? {}) as { enabled?: boolean; message?: string | null }
  if (!value.enabled) return { ok: true }

  const rawToken = crypto.randomUUID()
  const bypass_hash = await sha256Hex(rawToken)
  const { error } = await supabase.from('app_settings').upsert({
    key: 'maintenance',
    value: { ...value, bypass_hash },
    updated_at: new Date().toISOString(),
  })
  if (error) return { error: 'Failed' }

  const cookieStore = await cookies()
  cookieStore.set('mnt_bypass', rawToken, {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7,
  })
  return { ok: true }
}

export async function resolveFeedback(id: string, resolved: boolean): Promise<{ ok?: true; error?: string }> {
  const supabase = await requireAdmin()
  if (!supabase) return { error: 'Unauthorized' }
  const { error } = await supabase.from('feedback').update({ resolved }).eq('id', id)
  return error ? { error: 'Failed to update' } : { ok: true }
}

export async function deleteFeedback(id: string): Promise<{ ok?: true; error?: string }> {
  const supabase = await requireAdmin()
  if (!supabase) return { error: 'Unauthorized' }
  const { error } = await supabase.from('feedback').delete().eq('id', id)
  return error ? { error: 'Failed to delete' } : { ok: true }
}

// ── Inbox (inbound email) ──────────────────────────────────────────
export async function setInboundFlags(
  id: string,
  patch: { is_read?: boolean; is_archived?: boolean }
): Promise<{ ok?: true; error?: string }> {
  const supabase = await requireAdmin()
  if (!supabase) return { error: 'Unauthorized' }
  const { error } = await supabase.from('inbound_emails').update(patch).eq('id', id)
  return error ? { error: 'Failed to update' } : { ok: true }
}

export async function deleteInbound(id: string): Promise<{ ok?: true; error?: string }> {
  const supabase = await requireAdmin()
  if (!supabase) return { error: 'Unauthorized' }
  const { error } = await supabase.from('inbound_emails').delete().eq('id', id)
  return error ? { error: 'Failed to delete' } : { ok: true }
}

// Reply to an inbound email via Resend. Sends from the address it was received
// at (an @rcmndly.com address on the verified domain) and threads the reply
// with In-Reply-To / References so it lands in the sender's conversation.
export async function replyToInbound(id: string, body: string): Promise<{ ok?: true; error?: string }> {
  const supabase = await requireAdmin()
  if (!supabase) return { error: 'Unauthorized' }
  const message = body.trim()
  if (!message) return { error: 'Reply is empty' }

  const { data: email } = await supabase
    .from('inbound_emails')
    .select('from_address, to_address, subject, message_id')
    .eq('id', id)
    .maybeSingle()
  if (!email) return { error: 'Email not found' }

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return { error: 'Email sending is not configured' }

  const from = (email.to_address as string | null)?.includes('@rcmndly.com')
    ? `Recommendly <${email.to_address}>`
    : (process.env.RESEND_FROM ?? 'Recommendly <noreply@rcmndly.com>')
  const subject = (email.subject as string | null)?.replace(/^(re:\s*)+/i, '') ?? ''

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        from,
        to: [email.from_address],
        subject: `Re: ${subject}`,
        text: message,
        ...(email.message_id ? { headers: { 'In-Reply-To': email.message_id, References: email.message_id } } : {}),
      }),
    })
    if (!res.ok) return { error: 'Resend rejected the reply' }
  } catch {
    return { error: 'Could not send the reply' }
  }

  await supabase.from('inbound_emails').update({ is_read: true }).eq('id', id)
  return { ok: true }
}

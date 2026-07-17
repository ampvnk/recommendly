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


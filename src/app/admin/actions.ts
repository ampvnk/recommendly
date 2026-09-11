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

// ── User management (Terms §3/§5 enforcement; migration 021) ─────
export interface AdminUserRow {
  id: string
  username: string
  display_name: string | null
  email: string
  created_at: string
  list_count: number
  rec_count: number
}

export async function adminListUsers(search: string): Promise<{ users?: AdminUserRow[]; error?: string }> {
  const supabase = await requireAdmin()
  if (!supabase) return { error: 'Unauthorized' }
  const { data, error } = await supabase.rpc('admin_list_users', { search: search.trim() || null, lim: 100 })
  if (error) return { error: 'Failed to load users — is migration 021 applied?' }
  return { users: (data ?? []) as AdminUserRow[] }
}

export async function adminRenameUser(target: string, newUsername: string): Promise<{ ok?: true; error?: string }> {
  const supabase = await requireAdmin()
  if (!supabase) return { error: 'Unauthorized' }
  const { error } = await supabase.rpc('admin_rename_user', { target, new_username: newUsername })
  if (error) {
    if (error.message?.includes('duplicate') || error.code === '23505') return { error: 'That username is taken' }
    return { error: error.message?.includes('admin') ? 'Cannot modify an admin account' : 'Rename failed' }
  }
  return { ok: true }
}

export async function adminDeleteUser(target: string): Promise<{ ok?: true; error?: string }> {
  const supabase = await requireAdmin()
  if (!supabase) return { error: 'Unauthorized' }
  const { error } = await supabase.rpc('admin_delete_user', { target })
  if (error) {
    return { error: error.message?.includes('admin') ? 'Cannot delete an admin account' : 'Delete failed' }
  }
  return { ok: true }
}

// AI second opinion on usernames/display names — catches what the wordlist
// can't (obfuscation, foreign slurs, innuendo). Uses OpenAI's free moderation
// endpoint; returns the ids the model flags.
export async function adminAiScanUsernames(
  users: { id: string; username: string; display_name: string | null }[]
): Promise<{ flagged?: { id: string; reason: string }[]; error?: string }> {
  const supabase = await requireAdmin()
  if (!supabase) return { error: 'Unauthorized' }
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) return { error: 'OPENAI_API_KEY is not configured' }

  const flagged: { id: string; reason: string }[] = []
  const CHUNK = 30
  for (let i = 0; i < users.length; i += CHUNK) {
    const chunk = users.slice(i, i + CHUNK)
    try {
      const res = await fetch('https://api.openai.com/v1/moderations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(10_000),
        body: JSON.stringify({
          model: 'omni-moderation-latest',
          input: chunk.map(u => `${u.username} ${u.display_name ?? ''}`.trim().slice(0, 100)),
        }),
      })
      if (!res.ok) return { error: `Moderation API error (${res.status})` }
      const data: { results?: { flagged: boolean; categories?: Record<string, boolean>; category_scores?: Record<string, number> }[] } = await res.json()
      for (let j = 0; j < chunk.length; j++) {
        const r = data.results?.[j]
        if (!r) continue
        const s = r.category_scores ?? {}
        const suspicious = r.flagged || (s['harassment'] ?? 0) > 0.4 || (s['hate'] ?? 0) > 0.3 || (s['sexual'] ?? 0) > 0.5
        if (suspicious) {
          const top = Object.entries(s).sort((a, b) => b[1] - a[1])[0]
          flagged.push({ id: chunk[j].id, reason: top ? top[0] : 'flagged' })
        }
      }
    } catch {
      return { error: 'Moderation API timed out' }
    }
  }
  return { flagged }
}


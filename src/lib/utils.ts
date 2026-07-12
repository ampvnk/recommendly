import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Short share token. 62-char alphabet → 62^8 ≈ 2.18e14 combinations at length 8,
// large enough that enumerating other people's public lists is infeasible.
// Uses crypto randomness; uniqueness is enforced by the DB unique constraint
// (callers retry with a fresh token on collision).
export function generateToken(length = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, b => chars[b % chars.length]).join('')
}

// autoFocus replacement (pass as ref): focuses only on hover-capable
// devices. On phones an uninvited keyboard is intrusive — users tap the
// field themselves.
export function desktopAutoFocus(el: HTMLInputElement | HTMLTextAreaElement | null) {
  if (el && window.matchMedia('(hover: hover)').matches) el.focus()
}

// Age gate — the consent model (and our Terms) require users to be 16+.
export const MIN_AGE = 16

export function isAtLeastMinAge(birthDate: string): boolean {
  const birth = new Date(birthDate)
  if (isNaN(birth.getTime())) return false
  const now = new Date()
  let age = now.getFullYear() - birth.getFullYear()
  const m = now.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--
  return age >= MIN_AGE
}

// Latest birth date that still satisfies the age gate — used as <input max>.
export function maxBirthDate(): string {
  const d = new Date()
  d.setFullYear(d.getFullYear() - MIN_AGE)
  return d.toISOString().split('T')[0]
}

// Accept a user-supplied URL only if it resolves to http(s). Returns a
// normalized href, or null for anything dangerous (javascript:, data:, etc).
// A bare "example.com" is upgraded to https://example.com.
// Used at every sink where a stored URL becomes an <a href>.
export function safeHttpUrl(value: string | null | undefined): string | null {
  if (!value) return null
  const raw = value.trim()
  if (!raw) return null
  for (const candidate of [raw, `https://${raw}`]) {
    try {
      const u = new URL(candidate)
      if (u.protocol === 'http:' || u.protocol === 'https:') return u.toString()
      return null // explicit dangerous scheme (javascript:, data:…) — reject outright
    } catch {
      /* fall through and try the https-prefixed candidate */
    }
  }
  return null
}


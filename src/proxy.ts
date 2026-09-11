import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy-session'

// ── Maintenance mode ─────────────────────────────────────────────
// The flag lives in app_settings (key 'maintenance') so it can be toggled
// from /admin without a redeploy. Cached in-memory for 10s per instance —
// flipping the switch propagates within seconds without per-request latency.

interface MaintenanceValue {
  enabled?: boolean
  mode?: 'maintenance' | 'coming_soon'
  message?: string | null
  bypass_hash?: string | null
}

let mntCache: { value: MaintenanceValue | null; ts: number } = { value: null, ts: 0 }

async function getMaintenance(): Promise<MaintenanceValue | null> {
  if (Date.now() - mntCache.ts < 10_000) return mntCache.value
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !key) return null
    const res = await fetch(
      `${url}/rest/v1/app_settings?key=eq.maintenance&select=value`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: 'no-store' }
    )
    if (res.ok) {
      const rows = (await res.json()) as { value: MaintenanceValue }[]
      mntCache = { value: rows[0]?.value ?? null, ts: Date.now() }
    } else {
      mntCache.ts = Date.now() // don't hammer a failing endpoint; keep last value
    }
  } catch {
    mntCache.ts = Date.now()
  }
  return mntCache.value
}

// The bypass cookie holds a raw token; only its SHA-256 hash is stored in the
// (publicly readable) setting, so visitors can't lift the token via REST.
async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
}

// Paths that must keep working during maintenance / coming-soon:
// the curtain pages themselves, the admin panel, auth (so the admin can sign
// in), the legal pages (the registration form — reachable behind the curtain —
// requires consenting to them) and the metadata image routes (favicon).
const MAINTENANCE_EXEMPT = ['/maintenance', '/coming-soon', '/admin', '/auth', '/terms', '/privacy', '/icon', '/apple-icon', '/opengraph-image', '/robots.txt', '/sitemap.xml', '/api/digest']

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (!MAINTENANCE_EXEMPT.some(p => pathname.startsWith(p))) {
    const mnt = await getMaintenance()
    if (mnt?.enabled) {
      const cookie = request.cookies.get('mnt_bypass')?.value
      const bypassed = !!cookie && !!mnt.bypass_hash && (await sha256Hex(cookie)) === mnt.bypass_hash
      if (!bypassed) {
        const comingSoon = mnt.mode === 'coming_soon'
        if (pathname.startsWith('/api')) {
          return NextResponse.json(
            { error: comingSoon ? 'Recommendly hasn’t launched yet.' : 'Service temporarily unavailable — maintenance in progress.' },
            { status: 503 }
          )
        }
        const url = request.nextUrl.clone()
        url.pathname = comingSoon ? '/coming-soon' : '/maintenance'
        // Maintenance signals a temporary outage (503 → crawlers back off);
        // coming-soon renders as the site's face (200, noindex on the page).
        return NextResponse.rewrite(url, comingSoon ? undefined : { status: 503 })
      }
    }
  }

  return await updateSession(request)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}

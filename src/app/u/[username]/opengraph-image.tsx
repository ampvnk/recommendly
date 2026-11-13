import { ImageResponse } from 'next/og'
import { OG, OgWordmark, ogFonts } from '@/lib/og'

export const alt = 'Recommendly profile'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// Plain REST fetch — no cookies/session machinery needed for public data
async function fetchProfile(username: string) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !key) return null
    const res = await fetch(
      `${url}/rest/v1/public_profiles?username=eq.${encodeURIComponent(username)}&select=username,display_name,bio,avatar_url`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` }, next: { revalidate: 3600 } }
    )
    if (!res.ok) return null
    const rows = await res.json()
    return rows?.[0] ?? null
  } catch {
    return null
  }
}

/** The manual's link preview at 1200×630: paper, the wordmark, one big
 *  line in Bricolage, one quiet line in Inter, the address in mono. */
export default async function OgImage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const profile = await fetchProfile(username)
  const name = profile?.display_name || profile?.username || username
  const handle = profile?.username || username
  // Only embed an https avatar: ImageResponse fetches the URL server-side, and
  // anything else would either fail the render or leak a local path.
  const avatar = typeof profile?.avatar_url === 'string' && profile.avatar_url.startsWith('https://')
    ? profile.avatar_url
    : null

  return new ImageResponse(
    (
      <div style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        background: OG.paper, padding: 72, fontFamily: 'Inter',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <OgWordmark size={44} />
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} alt="" width={112} height={112}
              style={{ width: 112, height: 112, borderRadius: 9999, objectFit: 'cover', border: `2px solid ${OG.line}` }} />
          ) : null}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', fontFamily: 'Bricolage', fontWeight: 700, fontSize: 96, lineHeight: 1, letterSpacing: -2.9, color: OG.ink, maxWidth: 1050 }}>
            {`Send ${name.slice(0, 28)} a recommendation`}
          </div>
          <div style={{ display: 'flex', fontSize: 34, color: OG.ink2 }}>Takes 20 seconds. No account needed.</div>
        </div>
        <div style={{ display: 'flex', fontFamily: 'Mono', fontSize: 28, color: OG.ink3 }}>{`rcmndly.com/u/${handle}`}</div>
      </div>
    ),
    { ...size, fonts: await ogFonts() }
  )
}

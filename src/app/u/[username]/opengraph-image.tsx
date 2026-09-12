import { ImageResponse } from 'next/og'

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

export default async function OgImage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const profile = await fetchProfile(username)
  const name = profile?.display_name || profile?.username || username
  const handle = profile?.username || username
  const bio = (profile?.bio ?? '').slice(0, 120)
  const initial = (name[0] ?? 'R').toUpperCase()
  // Only embed an https avatar: ImageResponse fetches the URL server-side, and
  // anything else would either fail the render or leak a local path.
  const avatar = typeof profile?.avatar_url === 'string' && profile.avatar_url.startsWith('https://')
    ? profile.avatar_url
    : null

  return new ImageResponse(
    (
      <div style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
        background: '#04071a', position: 'relative', padding: 64, fontFamily: 'sans-serif',
      }}>
        <div style={{
          position: 'absolute', top: -220, left: -180, width: 700, height: 700, borderRadius: 9999,
          background: 'radial-gradient(circle, rgba(37,99,235,0.45) 0%, rgba(37,99,235,0) 70%)',
        }} />
        <div style={{
          position: 'absolute', bottom: -260, right: -160, width: 800, height: 800, borderRadius: 9999,
          background: 'radial-gradient(circle, rgba(124,58,237,0.40) 0%, rgba(124,58,237,0) 70%)',
        }} />

        {/* Logo row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(120deg, #2563eb, #7c3aed)', color: '#fff', fontSize: 28, fontWeight: 900,
          }}>R</div>
          <div style={{ color: '#fff', fontSize: 30, fontWeight: 800 }}>Recommendly</div>
        </div>

        {/* Profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, marginTop: 76 }}>
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatar}
              alt=""
              width={160}
              height={160}
              style={{
                width: 160, height: 160, borderRadius: 9999, objectFit: 'cover',
                border: '5px solid rgba(255,255,255,0.15)',
              }}
            />
          ) : (
            <div style={{
              width: 160, height: 160, borderRadius: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'linear-gradient(120deg, #2563eb, #7c3aed)', color: '#fff', fontSize: 76, fontWeight: 900,
              border: '5px solid rgba(255,255,255,0.15)',
            }}>{initial}</div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ color: '#fff', fontSize: 64, fontWeight: 900, letterSpacing: -1.5 }}>{name}</div>
            <div style={{ color: '#64748b', fontSize: 32, marginTop: 4, display: 'flex' }}>@{handle}</div>
            {bio ? (
              <div style={{ color: '#94a3b8', fontSize: 27, marginTop: 18, maxWidth: 760, display: 'flex' }}>{bio}</div>
            ) : null}
          </div>
        </div>

        {/* CTA strip */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 'auto' }}>
          <div style={{
            display: 'flex', padding: '16px 34px', borderRadius: 18, fontSize: 28, fontWeight: 800, color: '#fff',
            background: 'linear-gradient(120deg, #2563eb, #7c3aed)',
          }}>
            Recommend me something →
          </div>
          <div style={{ color: '#64748b', fontSize: 24, display: 'flex' }}>no account needed</div>
        </div>
      </div>
    ),
    size
  )
}

import { ImageResponse } from 'next/og'

export const alt = 'Recommend something on Recommendly'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const CAT_ACCENT: Record<string, { a: string; b: string; label: string }> = {
  movies: { a: '#2563eb', b: '#7c3aed', label: 'Movies' },
  series: { a: '#7c3aed', b: '#2563eb', label: 'Series' },
  books:  { a: '#ea580c', b: '#db2777', label: 'Books'  },
  music:  { a: '#16a34a', b: '#0d9488', label: 'Music'  },
  games: { a: '#dc2626', b: '#7c3aed', label: 'Games' },
  podcasts: { a: '#0891b2', b: '#2563eb', label: 'Podcasts' },
  places: { a: '#db2777', b: '#ea580c', label: 'Places' },
}

async function fetchList(token: string) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !key) return null
    const headers = { apikey: key, Authorization: `Bearer ${key}` }
    const res = await fetch(
      `${url}/rest/v1/recommendation_lists?token=eq.${encodeURIComponent(token)}&is_public=eq.true&select=title,description,category,user_id`,
      { headers, next: { revalidate: 3600 } }
    )
    if (!res.ok) return null
    const list = (await res.json())?.[0]
    if (!list) return null

    const ownerRes = await fetch(
      `${url}/rest/v1/public_profiles?id=eq.${list.user_id}&select=username,display_name`,
      { headers, next: { revalidate: 3600 } }
    )
    const owner = ownerRes.ok ? (await ownerRes.json())?.[0] : null
    return { ...list, owner }
  } catch {
    return null
  }
}

export default async function OgImage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const list = await fetchList(token)
  const cat = CAT_ACCENT[list?.category as string] ?? CAT_ACCENT.movies
  const name = list?.owner?.display_name || list?.owner?.username || 'A friend'
  const title = list?.title ?? 'their list'

  return new ImageResponse(
    (
      <div style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center',
        background: '#04071a', position: 'relative', padding: 64, fontFamily: 'sans-serif',
      }}>
        <div style={{
          position: 'absolute', top: -220, left: -180, width: 750, height: 750, borderRadius: 9999,
          background: `radial-gradient(circle, ${cat.a}66 0%, ${cat.a}00 70%)`,
        }} />
        <div style={{
          position: 'absolute', bottom: -260, right: -160, width: 800, height: 800, borderRadius: 9999,
          background: `radial-gradient(circle, ${cat.b}59 0%, ${cat.b}00 70%)`,
        }} />

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(120deg, #2563eb, #7c3aed)', color: '#fff', fontSize: 28, fontWeight: 900,
          }}>R</div>
          <div style={{ color: '#fff', fontSize: 30, fontWeight: 800 }}>Recommendly</div>
        </div>

        {/* Ask */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 70 }}>
          <div style={{
            display: 'flex', padding: '8px 24px', borderRadius: 999, fontSize: 24, fontWeight: 700,
            background: 'rgba(255,255,255,0.07)', border: `2px solid ${cat.a}66`, color: '#e2e8f0',
          }}>{cat.label}</div>

          <div style={{ color: '#94a3b8', fontSize: 34, marginTop: 34, display: 'flex' }}>
            <span style={{ color: '#fff', fontWeight: 800 }}>{name}</span>
            <span style={{ marginLeft: 12 }}>is asking for recommendations:</span>
          </div>

          <div style={{
            color: '#fff', fontSize: 72, fontWeight: 900, letterSpacing: -1.5, marginTop: 18,
            maxWidth: 1000, textAlign: 'center', display: 'flex',
          }}>
            “{title.slice(0, 60)}”
          </div>
        </div>

        {/* CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 'auto' }}>
          <div style={{
            display: 'flex', padding: '16px 34px', borderRadius: 18, fontSize: 28, fontWeight: 800, color: '#fff',
            background: `linear-gradient(120deg, ${cat.a}, ${cat.b})`,
          }}>
            Add your pick →
          </div>
          <div style={{ color: '#64748b', fontSize: 24, display: 'flex' }}>no account needed · takes 20 seconds</div>
        </div>
      </div>
    ),
    size
  )
}

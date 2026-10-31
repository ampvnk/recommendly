import { ImageResponse } from 'next/og'
import { OG, OG_CATEGORY, OgMark, ogFonts, ogTint } from '@/lib/og'

export const alt = 'Recommend something on Recommendly'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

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
  const cat = OG_CATEGORY[list?.category as string] ?? OG_CATEGORY.movies
  const name = list?.owner?.display_name || list?.owner?.username || 'A friend'
  const title = list?.title ?? 'their list'

  return new ImageResponse(
    (
      <div style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center',
        background: OG.paper, position: 'relative', padding: 64,
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <OgMark size={48} />
          <div style={{ color: OG.ink, fontFamily: 'Outfit', fontSize: 30, fontWeight: 900 }}>Recommendly</div>
        </div>

        {/* Ask */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 64 }}>
          <div style={{
            display: 'flex', padding: '8px 24px', borderRadius: 999, fontSize: 24, fontWeight: 700,
            background: OG.surface, border: `2px solid ${ogTint(cat.color, 0.35)}`, color: cat.color,
          }}>{cat.label}</div>

          <div style={{ color: OG.ink2, fontSize: 34, marginTop: 34, display: 'flex' }}>
            <span style={{ color: OG.ink, fontFamily: 'Outfit', fontWeight: 900 }}>{name}</span>
            <span style={{ marginLeft: 12 }}>is asking for recommendations:</span>
          </div>

          <div style={{
            color: OG.ink, fontFamily: 'Outfit', fontSize: 72, fontWeight: 900, letterSpacing: -2, lineHeight: 1.08,
            marginTop: 18, maxWidth: 1000, textAlign: 'center', display: 'flex',
          }}>
            “{title.slice(0, 60)}”
          </div>
        </div>

        {/* CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 'auto' }}>
          <div style={{
            display: 'flex', padding: '16px 34px', borderRadius: 20, fontSize: 28, fontFamily: 'Outfit', fontWeight: 900, color: '#fff',
            background: OG.brand,
          }}>
            Add your pick →
          </div>
          <div style={{ color: OG.ink3, fontSize: 24, display: 'flex' }}>no account needed · takes 20 seconds</div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() }
  )
}

import { ImageResponse } from 'next/og'
import { OG, OG_CATEGORY, OgWordmark, ogFonts } from '@/lib/og'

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

/** The manual's link preview at 1200×630: paper, the wordmark, one big
 *  line in Bricolage, one quiet line in Inter, the address in mono. */
export default async function OgImage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const list = await fetchList(token)
  const cat = OG_CATEGORY[list?.category as string] ?? OG_CATEGORY.movies
  const name = list?.owner?.display_name || list?.owner?.username || 'a friend'
  const title = list?.title ?? 'their list'

  return new ImageResponse(
    (
      <div style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        background: OG.paper, padding: 72, fontFamily: 'Inter',
      }}>
        <OgWordmark size={44} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {/* The list, as the manual's category chip: a tile, then ink */}
          <div style={{ display: 'flex', alignSelf: 'flex-start', alignItems: 'center', gap: 14, padding: '10px 26px 10px 12px', borderRadius: 999, background: OG.surface, border: `2px solid ${OG.line}` }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: cat.color }} />
            <div style={{ display: 'flex', fontSize: 30, fontWeight: 600, color: OG.ink }}>{title.slice(0, 40)}</div>
          </div>
          <div style={{ display: 'flex', fontFamily: 'Bricolage', fontWeight: 700, fontSize: 96, lineHeight: 1, letterSpacing: -2.9, color: OG.ink, maxWidth: 1050 }}>
            {`Send ${name.slice(0, 28)} a recommendation`}
          </div>
          <div style={{ display: 'flex', fontSize: 34, color: OG.ink2 }}>Takes 20 seconds. No account needed.</div>
        </div>
        <div style={{ display: 'flex', fontFamily: 'Mono', fontSize: 28, color: OG.ink3 }}>{`rcmndly.com/r/${token}`}</div>
      </div>
    ),
    { ...size, fonts: await ogFonts() }
  )
}

import { ImageResponse } from 'next/og'
import { OG, OgWordmark, ogFonts } from '@/lib/og'

export const alt = 'Recommendly · your personal recommendation inbox'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

/** The manual's link preview at 1200×630: paper, the wordmark, one big
 *  line in Bricolage, one quiet line in Inter, the address in mono. */
export default async function OgImage() {
  return new ImageResponse(
    (
      <div style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        background: OG.paper, padding: 72, fontFamily: 'Inter',
      }}>
        <OgWordmark size={44} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', fontFamily: 'Bricolage', fontWeight: 700, fontSize: 112, lineHeight: 1, letterSpacing: -3.4, color: OG.ink }}>
            One link. Every tip.
          </div>
          <div style={{ display: 'flex', fontSize: 34, color: OG.ink2, maxWidth: 960, lineHeight: 1.35 }}>
            Your friends’ recommendations, in one inbox. They never need an account.
          </div>
        </div>
        <div style={{ display: 'flex', fontFamily: 'Mono', fontSize: 28, color: OG.ink3 }}>rcmndly.com</div>
      </div>
    ),
    { ...size, fonts: await ogFonts() }
  )
}

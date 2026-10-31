import { ImageResponse } from 'next/og'
import { OG, OG_CATEGORY, OgMark, ogFonts } from '@/lib/og'

export const alt = 'Recommendly · your personal recommendation inbox'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const CHIPS = ['movies', 'series', 'books', 'music'].map(k => OG_CATEGORY[k])

export default async function OgImage() {
  return new ImageResponse(
    (
      <div style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
        background: OG.paper, position: 'relative', padding: 64,
      }}>
        {/* One soft brand wash, so the card is not flat white in a feed */}
        <div style={{
          position: 'absolute', bottom: -320, right: -220, width: 820, height: 820, borderRadius: 9999,
          background: 'radial-gradient(circle closest-side, rgba(124,58,237,0.12), rgba(124,58,237,0))',
        }} />

        {/* Logo row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <OgMark size={56} />
          <div style={{ color: OG.ink, fontFamily: 'Outfit', fontSize: 36, fontWeight: 900 }}>Recommendly</div>
          <div style={{
            display: 'flex', padding: '4px 10px', borderRadius: 8, fontSize: 15, fontFamily: 'Outfit', fontWeight: 900,
            background: '#EEEEFF', color: OG.brandInk, letterSpacing: 1,
          }}>BETA</div>
        </div>

        {/* Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 64, fontFamily: 'Outfit', fontWeight: 900 }}>
          <div style={{ color: OG.ink, fontSize: 76, lineHeight: 1.05, letterSpacing: -2.5 }}>
            All the stuff they tell
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 20 }}>
            <div style={{ color: OG.ink, fontSize: 76, lineHeight: 1.15, letterSpacing: -2.5 }}>you to</div>
            <div style={{ color: OG.brandInk, fontSize: 76, lineHeight: 1.15, letterSpacing: -2.5 }}>
              watch · read · hear.
            </div>
          </div>
        </div>

        <div style={{ color: OG.ink2, fontSize: 30, marginTop: 28, maxWidth: 880, lineHeight: 1.35, display: 'flex' }}>
          One link collects every recommendation from your friends. No account needed.
        </div>

        {/* Chips */}
        <div style={{ display: 'flex', gap: 14, marginTop: 'auto' }}>
          {CHIPS.map(c => (
            <div key={c.label} style={{
              display: 'flex', padding: '10px 22px', borderRadius: 999, fontSize: 22, fontFamily: 'Outfit', fontWeight: 900,
              background: OG.surface, border: `1px solid ${OG.line}`, color: c.color,
            }}>{c.label}</div>
          ))}
          <div style={{
            display: 'flex', padding: '10px 22px', borderRadius: 999, fontSize: 22, fontWeight: 600,
            border: `1px dashed ${OG.ink3}`, color: OG.ink3,
          }}>more soon</div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() }
  )
}

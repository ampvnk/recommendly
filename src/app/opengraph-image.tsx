import { ImageResponse } from 'next/og'

export const alt = 'Recommendly — your personal recommendation inbox'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const CHIPS = [
  { label: 'Movies', color: '#60a5fa' },
  { label: 'Series', color: '#a78bfa' },
  { label: 'Books',  color: '#fb923c' },
  { label: 'Music',  color: '#4ade80' },
]

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
        background: '#04071a', position: 'relative', padding: 64,
        fontFamily: 'sans-serif',
      }}>
        {/* Blobs (radial gradients — satori has no blur) */}
        <div style={{
          position: 'absolute', top: -200, left: -200, width: 700, height: 700, borderRadius: 9999,
          background: 'radial-gradient(circle, rgba(37,99,235,0.45) 0%, rgba(37,99,235,0) 70%)',
        }} />
        <div style={{
          position: 'absolute', bottom: -250, right: -150, width: 800, height: 800, borderRadius: 9999,
          background: 'radial-gradient(circle, rgba(124,58,237,0.40) 0%, rgba(124,58,237,0) 70%)',
        }} />

        {/* Logo row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(120deg, #2563eb, #7c3aed)', color: '#fff', fontSize: 32, fontWeight: 900,
          }}>R</div>
          <div style={{ color: '#fff', fontSize: 36, fontWeight: 800 }}>Recommendly</div>
          <div style={{
            display: 'flex', padding: '4px 10px', borderRadius: 8, fontSize: 16, fontWeight: 700,
            background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(96,165,250,0.4)', color: '#93c5fd',
          }}>BETA</div>
        </div>

        {/* Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 70 }}>
          <div style={{ color: '#fff', fontSize: 76, fontWeight: 900, lineHeight: 1.05, letterSpacing: -2 }}>
            All the stuff they tell
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 20 }}>
            <div style={{ color: '#fff', fontSize: 76, fontWeight: 900, lineHeight: 1.15, letterSpacing: -2 }}>
              you to
            </div>
            <div style={{
              fontSize: 76, fontWeight: 900, lineHeight: 1.15, letterSpacing: -2,
              background: 'linear-gradient(120deg, #60a5fa, #a78bfa)',
              backgroundClip: 'text', color: 'transparent',
            }}>
              watch · read · hear.
            </div>
          </div>
        </div>

        <div style={{ color: '#94a3b8', fontSize: 30, marginTop: 28, display: 'flex' }}>
          One link collects every recommendation from your friends — no account needed.
        </div>

        {/* Chips */}
        <div style={{ display: 'flex', gap: 14, marginTop: 'auto' }}>
          {CHIPS.map(c => (
            <div key={c.label} style={{
              display: 'flex', padding: '10px 22px', borderRadius: 999, fontSize: 22, fontWeight: 700,
              background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: c.color,
            }}>{c.label}</div>
          ))}
          <div style={{
            display: 'flex', padding: '10px 22px', borderRadius: 999, fontSize: 22, fontWeight: 600,
            border: '1px dashed rgba(255,255,255,0.25)', color: '#64748b',
          }}>more soon</div>
        </div>
      </div>
    ),
    size
  )
}

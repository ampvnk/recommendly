'use client'
import { Film, ArrowUp, Heart } from 'lucide-react'

/**
 * Instagram story templates.
 *
 * Rendered at 1/4 scale (270×480 for a 1080×1920 canvas) so several fit side
 * by side. Every position below is quoted in full-size pixels, because that is
 * what the generator in ShareStoryModal works in.
 */

type Hue = (key: string) => string

// Instagram covers the top of a story with the profile row and the bottom with
// the reply bar. Anything outside 250…1670 is drawn under their chrome.
const SAFE_TOP = 250
const SAFE_BOTTOM = 250
const H = 1920
const SCALE = 0.25

const px = (n: number) => `${n * SCALE}px`

function Phone({ children, label, note }: { children: React.ReactNode; label: string; note: string }) {
  return (
    <div>
      <div className="text-[12px] font-black mb-1" style={{ color: 'var(--ink)' }}>{label}</div>
      <p className="text-[11px] mb-2.5 leading-relaxed" style={{ color: 'var(--ink-2)' }}>{note}</p>
      <div className="relative rounded-[18px] overflow-hidden flex-shrink-0"
        style={{ width: px(1080), height: px(H), border: '1px solid var(--line-firm)', boxShadow: 'var(--shadow)' }}>
        {children}
      </div>
    </div>
  )
}

/** The zones Instagram will cover, drawn over a template. */
function SafeOverlay() {
  return (
    <>
      {[[0, SAFE_TOP, 'IG profile row'], [H - SAFE_BOTTOM, SAFE_BOTTOM, 'IG reply bar']].map(([top, h, t]) => (
        <div key={t as string} className="absolute left-0 right-0 flex items-center justify-center"
          style={{
            top: px(top as number), height: px(h as number),
            background: 'repeating-linear-gradient(45deg, rgba(239,68,68,.28) 0 6px, rgba(239,68,68,.12) 6px 12px)',
            borderTop: t === 'IG reply bar' ? '1px dashed rgba(255,255,255,.5)' : undefined,
            borderBottom: t === 'IG profile row' ? '1px dashed rgba(255,255,255,.5)' : undefined,
          }}>
          <span className="text-[8px] font-black uppercase tracking-wider text-white">{t as string}</span>
        </div>
      ))}
    </>
  )
}

/** Shared body of a template, so light and dark differ only in tokens. */
function Template({ bg, ink, ink2, accent, chipBg, stickerBorder, cardBg }: {
  bg: string; ink: string; ink2: string; accent: string
  chipBg: string; stickerBorder: string; cardBg: string
}) {
  return (
    <div className="absolute inset-0" style={{ background: bg }}>
      {/* Brand, pushed clear of the profile row */}
      <div className="absolute flex items-center gap-1.5"
        style={{ top: px(300), left: 0, right: 0, justifyContent: 'center' }}>
        <span className="rounded-md flex items-center justify-center text-white font-black"
          style={{ width: px(64), height: px(64), fontSize: px(34), background: 'linear-gradient(120deg,#4F46E5,#7C3AED)' }}>R</span>
        <span className="font-bold" style={{ fontSize: px(40), color: ink2 }}>Recommendly</span>
      </div>

      {/* The ask */}
      <div className="absolute left-0 right-0 text-center" style={{ top: px(560) }}>
        <span className="inline-flex items-center gap-1.5 rounded-full"
          style={{ padding: `${px(16)} ${px(34)}`, background: chipBg, color: accent, fontSize: px(32), fontWeight: 800 }}>
          <Film style={{ width: px(34), height: px(34) }} /> Movies
        </span>
        <div className="font-black tracking-tight leading-[1.05]"
          style={{ fontSize: px(96), color: ink, marginTop: px(46), paddingLeft: px(90), paddingRight: px(90) }}>
          Recommend me<br />a film
        </div>
        <div style={{ fontSize: px(38), color: ink2, marginTop: px(30) }}>
          takes 20 seconds · no account
        </div>
      </div>

      {/* Where the link sticker goes */}
      <div className="absolute left-0 right-0 flex flex-col items-center" style={{ top: px(1180) }}>
        <div className="rounded-[14px] flex items-center justify-center gap-1.5"
          style={{
            width: px(680), height: px(180),
            border: `${px(5)} dashed ${stickerBorder}`, color: ink2, fontSize: px(32), fontWeight: 600,
          }}>
          <ArrowUp style={{ width: px(38), height: px(38) }} /> place your link sticker here
        </div>
      </div>

      {/* Proof, low but still clear of the reply bar */}
      <div className="absolute left-0 right-0 flex justify-center" style={{ top: px(1450) }}>
        <div className="rounded-[12px] flex items-center gap-2"
          style={{ background: cardBg, padding: `${px(20)} ${px(28)}`, fontSize: px(30), color: ink2 }}>
          <Heart style={{ width: px(30), height: px(30), color: accent, fill: accent }} />
          <span>12 friends already sent one</span>
        </div>
      </div>
    </div>
  )
}

export default function Stories({ dark, hue }: { dark: boolean; hue: Hue }) {
  const blue = hue('movies')

  const light = {
    bg: '#FBFAF8', ink: '#1A1916', ink2: '#57544D', accent: blue,
    chipBg: `${blue}1f`, stickerBorder: '#D4D1C9', cardBg: '#F3F2EF',
  }
  const night = {
    bg: '#131419', ink: '#F1F0ED', ink2: '#A9AAB2', accent: blue,
    chipBg: `${blue}26`, stickerBorder: '#3A3E4A', cardBg: '#1B1D24',
  }

  return (
    <>
      <div className="flex flex-wrap gap-5 mb-6">
        <Phone label="Light" note="Stands out. Most stories in a feed are photos or dark, so paper reads as deliberate.">
          <Template {...light} />
        </Phone>
        <Phone label="Dark" note="Matches the app as it is today, and sits quietly against photo-heavy feeds.">
          <Template {...night} />
        </Phone>
        <Phone label="Safe zones" note="What Instagram covers. Both bands are unusable.">
          <Template {...(dark ? night : light)} />
          <SafeOverlay />
        </Phone>
      </div>

      <div className="dm-card p-5">
        <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: 'var(--ink-3)' }}>
          The current story breaks the safe area twice
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ color: 'var(--ink-3)' }}>
                {['Element', 'y', 'Verdict'].map(h => (
                  <th key={h} className="text-left font-black uppercase tracking-widest text-[10px] pb-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ['Logo', '150', false, 'Under the profile row'],
                ['Category chip', '560', true, ''],
                ['“Recommend me”', '720', true, ''],
                ['Link sticker zone', '1320–1510', true, ''],
                ['“no sign-up needed”', '1680', false, 'Under the reply bar'],
              ].map(([el, y, ok, why]) => (
                <tr key={el as string} style={{ borderTop: '1px solid var(--line)' }}>
                  <td className="py-2 font-bold" style={{ color: 'var(--ink)' }}>{el as string}</td>
                  <td className="py-2 font-mono" style={{ color: 'var(--ink-2)' }}>{y as string}</td>
                  <td className="py-2" style={{ color: ok ? 'var(--ink-3)' : '#C93F36', fontWeight: ok ? 400 : 700 }}>
                    {ok ? 'inside 250–1670' : `outside · ${why as string}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[13px] mt-4 leading-relaxed" style={{ color: 'var(--ink-2)' }}>
          The brand mark and the closing line are both drawn where Instagram puts its own chrome, so
          on a real phone they are partly hidden. The templates above move everything into
          <strong style={{ color: 'var(--ink)' }}> 250–1670</strong> and give the ask the room that
          the logo was taking.
        </p>
      </div>

      <div className="dm-card p-5 mt-4">
        <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: 'var(--ink-3)' }}>Rules for a story</p>
        {[
          ['One thing to read', 'A story gets about a second. The ask is the only thing at full size; everything else is support.'],
          ['The sticker needs a home', 'Leave an obvious empty zone for it. If the design is full, people drop the sticker over the text.'],
          ['Category, not decoration', 'The chip colour is the shelf colour, so a books story and a films story are distinguishable at a glance.'],
          ['No thin type', 'It is viewed at arm’s length on a bright screen. Nothing below 30px at full size, nothing under 600 weight.'],
        ].map(([t, d], i) => (
          <div key={t} className="flex gap-3 py-2.5" style={i ? { borderTop: '1px solid var(--line)' } : undefined}>
            <span className="text-[11px] font-black mt-0.5" style={{ color: 'var(--ink-3)' }}>{String(i + 1).padStart(2, '0')}</span>
            <div>
              <div className="text-[13px] font-bold" style={{ color: 'var(--ink)' }}>{t}</div>
              <p className="text-[12px] mt-0.5 leading-relaxed" style={{ color: 'var(--ink-2)' }}>{d}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

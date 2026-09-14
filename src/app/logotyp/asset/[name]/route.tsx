import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { NextResponse } from 'next/server'

/**
 * The brand assets, rendered rather than stored.
 *
 * Every one is drawn from the same values the app uses, so a downloaded logo
 * cannot drift from the one on the site the way a PNG checked into a folder
 * would. The R is set in the real Outfit Black file for the same reason — the
 * mark is a specific glyph, not "some bold sans".
 */

const BRAND = 'linear-gradient(120deg, #4F46E5, #7C3AED)'
const PAPER = '#FBFAF8'
const NIGHT = '#131419'
const INK = '#1A1916'
const INK_LIGHT = '#F1F0ED'

type Spec = { w: number; h: number; label: string }
const ASSETS: Record<string, Spec> = {
  'mark-512':        { w: 512,  h: 512,  label: 'App mark, 512' },
  'mark-1024':       { w: 1024, h: 1024, label: 'App mark, 1024' },
  'wordmark-light':  { w: 1200, h: 400,  label: 'Wordmark on paper' },
  'wordmark-dark':   { w: 1200, h: 400,  label: 'Wordmark on dark' },
  'banner-1500x500': { w: 1500, h: 500,  label: 'Profile banner' },
  'post-1080':       { w: 1080, h: 1080, label: 'Instagram post' },
  'story-1080x1920': { w: 1080, h: 1920, label: 'Instagram story' },
  // The grid triptych. 4:5 because that is the shape Instagram gives a grid
  // cell — a square would be cropped top and bottom the moment it lands there.
  'grid-1': { w: 1080, h: 1350, label: 'Grid 1 of 3' },
  'grid-2': { w: 1080, h: 1350, label: 'Grid 2 of 3' },
  'grid-3': { w: 1080, h: 1350, label: 'Grid 3 of 3' },
}

/** The mark. Radius is 21.875% of the side, the same ratio as the favicon. */
function Mark({ size }: { size: number }) {
  return (
    <div
      style={{
        width: size, height: size, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        background: BRAND, borderRadius: size * 0.21875,
        color: '#fff', fontSize: size * 0.625, fontWeight: 900, fontFamily: 'Outfit',
      }}
    >
      R
    </div>
  )
}

function Wordmark({ dark }: { dark: boolean }) {
  return (
    <div style={{
      width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
      gap: 36, background: dark ? NIGHT : PAPER,
    }}>
      <Mark size={168} />
      <div style={{
        fontSize: 132, fontWeight: 900, fontFamily: 'Outfit',
        letterSpacing: '-0.03em', color: dark ? INK_LIGHT : INK,
      }}>
        Recommendly
      </div>
    </div>
  )
}

/**
 * Three panels that read as one picture across a profile grid: the mess, the
 * product, the result. Nothing important crosses a seam, because Instagram
 * puts a gap between cells and anything spanning one gets chopped.
 */
function GridPanel({ n }: { n: 1 | 2 | 3 }) {
  const base = {
    width: '100%', height: '100%', display: 'flex', flexDirection: 'column' as const,
    background: PAPER, padding: 90,
  }

  if (n === 1) {
    const chats = ['watch severance!!', 'that book i told u about', 'the place from yesterday', 'ok but seriously watch it']
    return (
      <div style={{ ...base, justifyContent: 'center', gap: 26 }}>
        <div style={{ fontSize: 30, fontFamily: 'Outfit', fontWeight: 900, color: '#8E8A80', letterSpacing: '0.18em' }}>
          TODAY
        </div>
        {chats.map((t, i) => (
          <div key={t} style={{
            display: 'flex', alignSelf: 'flex-start', marginLeft: i % 2 ? 70 : 0,
            background: '#FFFFFF', border: '2px solid #E6E4DF', borderRadius: 34,
            padding: '22px 34px', fontSize: 38, fontFamily: 'Outfit', fontWeight: 900,
            color: '#57544D', opacity: 1 - i * 0.18,
          }}>
            {t}
          </div>
        ))}
        <div style={{ display: 'flex', fontSize: 34, fontFamily: 'Outfit', fontWeight: 900, color: '#8E8A80', marginTop: 20 }}>
          buried in the chat →
        </div>
      </div>
    )
  }

  if (n === 2) {
    return (
      <div style={{ ...base, alignItems: 'center', justifyContent: 'center', gap: 46, background: NIGHT }}>
        <Mark size={180} />
        {/* Two elements, not one string with a newline: satori refuses a div
            with more than one child unless it is explicitly flex. */}
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          fontSize: 78, fontFamily: 'Outfit', fontWeight: 900, letterSpacing: '-0.03em',
          color: INK_LIGHT, lineHeight: 1.08,
        }}>
          <div style={{ display: 'flex' }}>One link</div>
          <div style={{ display: 'flex' }}>collects them all</div>
        </div>
        <div style={{ fontSize: 34, fontFamily: 'Outfit', fontWeight: 900, color: '#A9AAB2' }}>
          rcmndly.com
        </div>
      </div>
    )
  }

  const rows: [string, string, string][] = [
    ['Severance', 'from Anna', '#7250D8'],
    ['Atomic Habits', 'from Lucy', '#B4700F'],
    ['Dune: Part Two', 'from Mark', '#2B5CE0'],
  ]
  return (
    <div style={{ ...base, justifyContent: 'center', gap: 26 }}>
      <div style={{ fontSize: 30, fontFamily: 'Outfit', fontWeight: 900, color: '#4338CA', letterSpacing: '0.18em' }}>
        YOUR INBOX
      </div>
      {rows.map(([title, from, hue]) => (
        <div key={title} style={{
          display: 'flex', alignItems: 'center', gap: 28,
          background: '#FFFFFF', border: '2px solid #E6E4DF', borderRadius: 28, padding: '30px 34px',
        }}>
          <div style={{ display: 'flex', width: 18, height: 76, borderRadius: 99, background: hue }} />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 44, fontFamily: 'Outfit', fontWeight: 900, color: INK }}>{title}</div>
            <div style={{ fontSize: 30, fontFamily: 'Outfit', fontWeight: 900, color: '#8E8A80' }}>{from}</div>
          </div>
        </div>
      ))}
      <div style={{ display: 'flex', fontSize: 34, fontFamily: 'Outfit', fontWeight: 900, color: '#4338CA', marginTop: 20 }}>
        all in one place
      </div>
    </div>
  )
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params
  const spec = ASSETS[name]
  if (!spec) return new NextResponse('Not found', { status: 404 })

  const outfit = await readFile(join(process.cwd(), 'src/app/fonts/outfit-900.ttf'))
  const fonts = [{ name: 'Outfit', data: outfit, style: 'normal' as const, weight: 900 as const }]

  let element: React.ReactElement

  if (name.startsWith('mark-')) {
    // Transparent around the mark, so it drops onto any background
    element = (
      <div style={{ width: '100%', height: '100%', display: 'flex' }}>
        <Mark size={spec.w} />
      </div>
    )
  } else if (name.startsWith('wordmark-')) {
    element = <Wordmark dark={name.endsWith('dark')} />
  } else if (name === 'banner-1500x500') {
    element = (
      <div style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 22, background: NIGHT,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Mark size={84} />
          <div style={{ fontSize: 68, fontWeight: 900, fontFamily: 'Outfit', letterSpacing: '-0.03em', color: INK_LIGHT }}>
            Recommendly
          </div>
        </div>
        <div style={{ fontSize: 32, fontFamily: 'Outfit', fontWeight: 900, color: '#A9AAB2' }}>
          One link collects every recommendation your friends send you
        </div>
      </div>
    )
  } else if (name === 'post-1080') {
    element = (
      <div style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 40, background: PAPER, padding: 90,
      }}>
        <Mark size={132} />
        <div style={{
          fontSize: 86, fontWeight: 900, fontFamily: 'Outfit', letterSpacing: '-0.03em',
          color: INK, textAlign: 'center', lineHeight: 1.1,
        }}>
          Recommend me something
        </div>
        <div style={{ fontSize: 38, fontFamily: 'Outfit', fontWeight: 900, color: '#57544D' }}>
          rcmndly.com
        </div>
      </div>
    )
  } else if (name.startsWith('grid-')) {
    element = <GridPanel n={Number(name.slice(5)) as 1 | 2 | 3} />
  } else {
    // Story. Everything inside 250–1670, the band Instagram does not cover
    // with its own profile row and reply bar.
    element = (
      <div style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
        alignItems: 'center', background: PAPER, paddingTop: 300, paddingBottom: 250,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Mark size={64} />
          <div style={{ fontSize: 40, fontWeight: 900, fontFamily: 'Outfit', color: '#57544D' }}>Recommendly</div>
        </div>
        <div style={{
          fontSize: 96, fontWeight: 900, fontFamily: 'Outfit', letterSpacing: '-0.03em',
          color: INK, textAlign: 'center', lineHeight: 1.05, marginTop: 190, paddingLeft: 90, paddingRight: 90,
        }}>
          Recommend me something
        </div>
        <div style={{ fontSize: 38, fontFamily: 'Outfit', fontWeight: 900, color: '#57544D', marginTop: 30 }}>
          takes 20 seconds · no account
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          width: 680, height: 180, marginTop: 190, borderRadius: 14,
          border: '5px dashed #D4D1C9', color: '#57544D', fontSize: 32, fontFamily: 'Outfit', fontWeight: 900,
        }}>
          place your link sticker here
        </div>
      </div>
    )
  }

  return new ImageResponse(element, { width: spec.w, height: spec.h, fonts })
}

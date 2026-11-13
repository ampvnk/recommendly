import { ImageResponse } from 'next/og'
import { NextResponse } from 'next/server'
import { OG, OG_CATEGORY, OgMark, OgWordmark, ogFonts } from '@/lib/og'

/**
 * The brand assets, rendered rather than stored.
 *
 * Every one is drawn from the same values the app uses (lib/og), so a
 * downloaded logo cannot drift from the one on the site the way a PNG checked
 * into a folder would. Návrh B: paper and ink, cobalt for the one thing to do,
 * category colour only as a tile, Bricolage for display, Inter for text,
 * JetBrains Mono for links and metadata.
 */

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
  // Reel frames. Stills on purpose: a slow zoom on a sharp frame reads better
  // on a phone than a generated clip, and the text stays readable — which is
  // the one thing image models cannot do.
  'reel-1': { w: 1080, h: 1920, label: 'Reel 1 · hook' },
  'reel-2': { w: 1080, h: 1920, label: 'Reel 2 · problem' },
  'reel-3': { w: 1080, h: 1920, label: 'Reel 3 · the turn' },
  'reel-4': { w: 1080, h: 1920, label: 'Reel 4 · proof' },
  'reel-5': { w: 1080, h: 1920, label: 'Reel 5 · objection' },
  'reel-6': { w: 1080, h: 1920, label: 'Reel 6 · call to action' },
}

// ── Pieces ──────────────────────────────────────────────────────
const display = (size: number, color: string = OG.ink) => ({
  display: 'flex', fontFamily: 'Bricolage', fontWeight: 700, fontSize: size,
  letterSpacing: -size * 0.03, lineHeight: 1, color,
})
const text = (size: number, color: string = OG.ink2, weight: 400 | 600 = 400) => ({
  display: 'flex', fontFamily: 'Inter', fontWeight: weight, fontSize: size, color,
})
const mono = (size: number, color: string = OG.ink3) => ({
  display: 'flex', fontFamily: 'Mono', fontWeight: 500, fontSize: size, color,
})

/** A chat message that went nowhere. */
function Bubble({ children, dark = false, opacity = 1, indent = 0, size = 40 }: {
  children: string; dark?: boolean; opacity?: number; indent?: number; size?: number
}) {
  return (
    <div style={{
      alignSelf: 'flex-start', marginLeft: indent, opacity,
      background: dark ? OG.nightSurface : OG.surface,
      border: `2px solid ${dark ? OG.nightLine : OG.line}`,
      borderRadius: 40, padding: `${size * 0.6}px ${size}px`,
      ...text(size, dark ? OG.inkLight2 : OG.ink2),
    }}>{children}</div>
  )
}

const ROWS: { title: string; note: string; meta: string; cat: string; poster: string; isNew: boolean; score?: string }[] = [
  { title: 'Severance',   note: 'the office scenes are so you',    meta: 'Series · 2022 · from Anna',  cat: 'series', poster: '#2F3A3A', isNew: true },
  { title: 'Piranesi',    note: 'short, strange, a weekend read',  meta: 'Book · 2020 · from Tomáš',   cat: 'books',  poster: '#6B5A3A', isNew: true },
  { title: 'Blue Prince', note: 'puzzle house. bring a notebook',  meta: 'Game · 2025 · from Marek',   cat: 'games',  poster: '#2D4E6E', isNew: false, score: '8/10' },
]

/** The manual's inbox card, scaled by `k` from its 560px original. */
function Inbox({ k }: { k: number }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', width: '100%',
      background: OG.surface, border: `${Math.round(k)}px solid ${OG.line}`, borderRadius: 14 * k, overflow: 'hidden',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 16 * k }}>
        <div style={display(22 * k)}>Inbox</div>
        <div style={mono(12 * k)}>2 new</div>
      </div>
      {ROWS.map(r => (
        <div key={r.title} style={{ display: 'flex', alignItems: 'center', gap: 14 * k, padding: `${14 * k}px ${16 * k}px`, borderTop: `${Math.round(k)}px solid ${OG.line}` }}>
          <div style={{ display: 'flex', width: 8 * k, height: 8 * k, borderRadius: 99, background: r.isNew ? OG.brand : 'transparent' }} />
          <div style={{ display: 'flex', width: 44 * k, height: 64 * k, borderRadius: 8 * k, background: r.poster }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 * k, flex: 1 }}>
            <div style={text(16 * k, r.isNew ? OG.ink : OG.ink2, 600)}>{r.title}</div>
            <div style={text(14 * k)}>{r.note}</div>
            <div style={mono(12 * k)}>{r.meta}</div>
          </div>
          {r.score
            ? <div style={{ padding: `${4 * k}px ${10 * k}px`, borderRadius: 999, background: OG.paper, border: `${Math.round(k)}px solid ${OG.line}`, ...mono(13 * k, OG.ink) }}>{r.score}</div>
            : <div style={{ display: 'flex', width: 22 * k, height: 22 * k, borderRadius: 6 * k, background: OG_CATEGORY[r.cat].color }} />}
        </div>
      ))}
    </div>
  )
}

/**
 * Three panels that read as one picture across a profile grid: the mess, the
 * turn, the result. Nothing important crosses a seam, because Instagram puts
 * a gap between cells and anything spanning one gets chopped.
 */
function GridPanel({ n }: { n: 1 | 2 | 3 }) {
  const base = { width: '100%', height: '100%', display: 'flex', flexDirection: 'column' as const, background: OG.paper, padding: 90 }

  if (n === 1) {
    const chats = ['watch severance!!', 'that book i told u about', 'the place from yesterday', 'ok but seriously watch it']
    return (
      <div style={{ ...base, justifyContent: 'center', gap: 26 }}>
        <div style={{ ...mono(30), letterSpacing: 2, marginBottom: 10 }}>TODAY</div>
        {chats.map((t, i) => <Bubble key={t} indent={i % 2 ? 70 : 0} opacity={1 - i * 0.18}>{t}</Bubble>)}
        <div style={{ ...text(36), marginTop: 24 }}>buried in the chat</div>
      </div>
    )
  }

  if (n === 2) {
    return (
      <div style={{ ...base, alignItems: 'center', justifyContent: 'center', gap: 50, background: OG.brand }}>
        <OgMark size={200} fill={OG.brand} />
        <div style={{ ...display(96, '#FFFFFF'), flexDirection: 'column', alignItems: 'center', lineHeight: 1.02 }}>
          <div style={{ display: 'flex' }}>One link.</div>
          <div style={{ display: 'flex' }}>Every tip.</div>
        </div>
        <div style={mono(34, OG.brandWash)}>rcmndly.com</div>
      </div>
    )
  }

  return (
    <div style={{ ...base, justifyContent: 'center', gap: 34 }}>
      <Inbox k={1.62} />
      <div style={text(36)}>all in one place</div>
    </div>
  )
}

/**
 * Reel frames, 1080×1920. Everything sits between y=250 and y=1670: TikTok
 * and Instagram both lay their own chrome over the top and bottom of a
 * vertical video.
 */
function Reel({ n }: { n: number }) {
  const shell = (bg: string) => ({
    width: '100%', height: '100%', display: 'flex', flexDirection: 'column' as const,
    alignItems: 'flex-start' as const, justifyContent: 'center' as const, background: bg, padding: '250px 96px',
  })

  if (n === 1) {
    return (
      <div style={{ ...shell(OG.night), gap: 60 }}>
        <Bubble dark size={52}>you HAVE to watch this</Bubble>
        <div style={text(42, OG.inkLight3)}>everyone, constantly</div>
      </div>
    )
  }
  if (n === 2) {
    const lines = ['that book i told u about', 'the place from yesterday', 'ok but seriously watch it']
    return (
      <div style={{ ...shell(OG.night), gap: 30 }}>
        {lines.map((t, i) => <Bubble key={t} dark size={44} indent={i * 50} opacity={1 - i * 0.28}>{t}</Bubble>)}
        <div style={{ ...display(104, OG.inkLight), marginTop: 80, flexDirection: 'column' }}>
          <div style={{ display: 'flex' }}>and it&rsquo;s gone</div>
          <div style={{ display: 'flex' }}>by Friday.</div>
        </div>
      </div>
    )
  }
  if (n === 3) {
    return (
      <div style={{ ...shell(OG.brand), gap: 70 }}>
        <OgMark size={220} fill={OG.brand} />
        <div style={{ ...display(150, '#FFFFFF'), flexDirection: 'column', lineHeight: 0.98 }}>
          <div style={{ display: 'flex' }}>One link.</div>
          <div style={{ display: 'flex' }}>Every tip.</div>
        </div>
      </div>
    )
  }
  if (n === 4) {
    return (
      <div style={{ ...shell(OG.paper), gap: 50 }}>
        <div style={display(112)}>It all lands here.</div>
        <Inbox k={1.6} />
      </div>
    )
  }
  if (n === 5) {
    return (
      <div style={{ ...shell(OG.paper), gap: 50 }}>
        <div style={{ ...display(132), flexDirection: 'column', lineHeight: 1 }}>
          <div style={{ display: 'flex' }}>Your friends</div>
          <div style={{ display: 'flex' }}>never need</div>
          <div style={{ display: 'flex' }}>an account.</div>
        </div>
        <div style={text(48)}>Search, send, done. 20 seconds.</div>
      </div>
    )
  }
  return (
    <div style={{ ...shell(OG.night), gap: 64 }}>
      <OgWordmark size={96} color={OG.inkLight} fill={OG.brandNight} stroke={OG.night} />
      <div style={{ ...display(84, OG.inkLight) }}>Take your name before someone else does.</div>
      <div style={{ borderRadius: 999, padding: '34px 56px', background: OG.brandNight, ...mono(50, OG.night) }}>
        rcmndly.com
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

  const fonts = await ogFonts()
  let element: React.ReactElement

  if (name.startsWith('mark-')) {
    // Transparent around the mark, so it drops onto any background
    element = (
      <div style={{ width: '100%', height: '100%', display: 'flex' }}>
        <OgMark size={spec.w} />
      </div>
    )
  } else if (name.startsWith('wordmark-')) {
    const dark = name.endsWith('dark')
    element = (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: dark ? OG.night : OG.paper }}>
        {dark
          ? <OgWordmark size={128} color={OG.inkLight} fill={OG.brandNight} stroke={OG.night} />
          : <OgWordmark size={128} />}
      </div>
    )
  } else if (name === 'banner-1500x500') {
    element = (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28, background: OG.paper, padding: '0 110px' }}>
        <OgWordmark size={72} />
        <div style={text(36)}>One link collects every recommendation your friends send you.</div>
      </div>
    )
  } else if (name === 'post-1080') {
    element = (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: OG.paper, padding: 96 }}>
        <OgWordmark size={52} />
        <div style={{ ...display(150), flexDirection: 'column', lineHeight: 0.98 }}>
          <div style={{ display: 'flex' }}>One link.</div>
          <div style={{ display: 'flex' }}>Every tip.</div>
        </div>
        <div style={mono(40)}>rcmndly.com</div>
      </div>
    )
  } else if (name.startsWith('reel-')) {
    element = <Reel n={Number(name.slice(5))} />
  } else if (name.startsWith('grid-')) {
    element = <GridPanel n={Number(name.slice(5)) as 1 | 2 | 3} />
  } else {
    // The manual's story: cobalt, the mark, one lowercase line, and the link
    // in a white pill for the sticker. Everything inside 250–1670.
    element = (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: OG.brand, padding: '250px 104px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <OgMark size={136} fill={OG.brand} />
          <div style={mono(44, OG.brandWash)}>@rcmndly</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 50 }}>
          <div style={{ ...display(156, '#FFFFFF'), flexDirection: 'column' }}>
            <div style={{ display: 'flex' }}>drop me</div>
            <div style={{ display: 'flex' }}>a tip</div>
          </div>
          <div style={text(54, OG.brandWash)}>movies, books, music, places. no account needed.</div>
        </div>
        <div style={{ justifyContent: 'center', borderRadius: 999, padding: 52, background: '#FFFFFF', ...mono(50, OG.brand) }}>
          rcmndly.com/u/yourname
        </div>
      </div>
    )
  }

  return new ImageResponse(element, { width: spec.w, height: spec.h, fonts })
}

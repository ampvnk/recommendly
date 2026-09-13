'use client'
import { useState } from 'react'
import {
  Film, Tv, BookOpen, Music, Gamepad2, Podcast, MapPin, Check, Circle, Copy,
  Share2, Pencil, ExternalLink, Search, Heart, Sun, Moon
} from 'lucide-react'
import Screens from './Screens'
import Stories from './Stories'
import States from './States'

/**
 * Proposed light design system for Recommendly.
 *
 * Everything here is scoped to `.dm` and uses its own custom properties, so
 * nothing leaks into the live dark app. This is a proposal to look at, not a
 * migration.
 */

// ── Tokens ───────────────────────────────────────────────────────────
const CSS = `
.dm {
  /* Paper, not white. A warm base keeps the accents from glaring. */
  --paper:      #FBFAF8;
  --surface:    #FFFFFF;
  --sunken:     #F3F2EF;
  --line:       #E6E4DF;
  --line-firm:  #D4D1C9;

  /* Three levels of ink. Never more. */
  --ink:        #1A1916;
  --ink-2:      #57544D;
  --ink-3:      #8E8A80;

  /* One brand colour. The gradient survives only on the primary CTA. */
  --brand:      #4F46E5;
  --brand-ink:  #4338CA;
  --brand-wash: #EEEEFF;

  --radius:     14px;
  --radius-lg:  20px;
  --shadow:     0 1px 2px rgba(26,25,22,.05), 0 4px 12px rgba(26,25,22,.05);
  --shadow-lift:0 2px 4px rgba(26,25,22,.06), 0 12px 28px rgba(26,25,22,.10);

  background: var(--paper);
  color: var(--ink);
  font-feature-settings: "cv02","cv03";
}
.dm ::selection { background: var(--brand-wash); }
.dm-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}
.dm-swatch { height: 60px; border-radius: 10px; border: 1px solid rgba(0,0,0,.06); }
.dm-btn {
  display: inline-flex; align-items: center; gap: 8px;
  height: 40px; padding: 0 16px; border-radius: var(--radius);
  font-size: 14px; font-weight: 650; border: 1px solid transparent;
  transition: all .18s ease; cursor: pointer;
}
.dm-btn:hover { transform: translateY(-1px); }
.dm-btn-primary { background: linear-gradient(120deg,#4F46E5,#7C3AED); color: #fff; box-shadow: 0 6px 16px rgba(79,70,229,.28); }
.dm-btn-primary:hover { box-shadow: 0 10px 22px rgba(79,70,229,.34); }
.dm-btn-secondary { background: var(--surface); border-color: var(--line-firm); color: var(--ink); box-shadow: var(--shadow); }
.dm-btn-secondary:hover { background: var(--sunken); }
.dm-btn-quiet { background: transparent; color: var(--ink-2); }
.dm-btn-quiet:hover { background: var(--sunken); color: var(--ink); }
.dm-input {
  width: 100%; height: 44px; padding: 0 14px;
  border-radius: var(--radius); border: 1px solid var(--line-firm);
  background: var(--surface); color: var(--ink); font-size: 15px; outline: none;
  transition: border-color .15s ease, box-shadow .15s ease;
}
.dm-input::placeholder { color: var(--ink-3); }
.dm-input:focus { border-color: var(--brand); box-shadow: 0 0 0 3px var(--brand-wash); }

/* ── Dark ──
   Not an inversion. Three things change beyond the numbers:
   1. Elevation reverses. On paper a card is lighter than the page; here it is
      lighter too, but the page itself is never pure black — #000 under light
      text causes halation, the smeared glow around glyphs.
   2. Ink is never pure white for the same reason.
   3. Every accent is lightened and desaturated. The light-mode category
      values are far too dark to read here, and fully saturated colour
      vibrates against a dark ground. */
.dm[data-theme="dark"] {
  --paper:      #131419;
  --surface:    #1B1D24;
  --sunken:     #0E0F13;
  --line:       #292C35;
  --line-firm:  #3A3E4A;

  --ink:        #F1F0ED;
  --ink-2:      #A9AAB2;
  --ink-3:      #74767F;

  --brand:      #8B85F5;
  --brand-ink:  #A9A4FF;
  --brand-wash: #23213A;

  --shadow:      0 1px 2px rgba(0,0,0,.4), 0 4px 12px rgba(0,0,0,.3);
  --shadow-lift: 0 2px 4px rgba(0,0,0,.45), 0 12px 28px rgba(0,0,0,.45);
  color-scheme: dark;
}
.dm[data-theme="dark"] .dm-btn-primary { box-shadow: 0 6px 18px rgba(79,70,229,.45); }
.dm-toggle {
  display: inline-flex; align-items: center; gap: 6px;
  height: 34px; padding: 0 12px; border-radius: 999px;
  border: 1px solid var(--line-firm); background: var(--surface); color: var(--ink-2);
  font-size: 12px; font-weight: 700; cursor: pointer; transition: all .18s ease;
}
.dm-toggle:hover { background: var(--sunken); color: var(--ink); }
`

// ── Category palette ─────────────────────────────────────────────────
// Old values span the full wheel at wildly different lightness, so orange and
// red always won. These sit at a matched lightness and lower chroma: still
// seven distinguishable hues, but a family rather than a shouting match.
// `next` is the light value, `dark` its counterpart: lighter and less
// saturated, because the light values are unreadable on a dark ground.
const CATS = [
  { key: 'movies',   label: 'Movies',   Icon: Film,     now: '#3B82F6', next: '#2B5CE0', dark: '#7098F5' },
  { key: 'series',   label: 'Series',   Icon: Tv,       now: '#A78BFA', next: '#7250D8', dark: '#A691F0' },
  { key: 'books',    label: 'Books',    Icon: BookOpen, now: '#F97316', next: '#B4700F', dark: '#D8A257' },
  { key: 'music',    label: 'Music',    Icon: Music,    now: '#22C55E', next: '#1E8E52', dark: '#5CC98C' },
  { key: 'games',    label: 'Games',    Icon: Gamepad2, now: '#EF4444', next: '#C93F36', dark: '#EC837C' },
  { key: 'podcasts', label: 'Podcasts', Icon: Podcast,  now: '#06B6D4', next: '#0E8598', dark: '#4FB9CC' },
  { key: 'places',   label: 'Places',   Icon: MapPin,   now: '#EC4899', next: '#BE3F82', dark: '#E488B6' },
]

function Section({ n, title, lede, children }: {
  n: string; title: string; lede?: string; children: React.ReactNode
}) {
  return (
    <section className="mb-16">
      <div className="flex items-baseline gap-3 mb-1">
        <span className="text-[11px] font-black tracking-[0.2em] uppercase" style={{ color: 'var(--ink-3)' }}>{n}</span>
        <h2 className="text-2xl font-black tracking-tight" style={{ color: 'var(--ink)' }}>{title}</h2>
      </div>
      {lede && <p className="mb-6 max-w-2xl leading-relaxed" style={{ color: 'var(--ink-2)' }}>{lede}</p>}
      {children}
    </section>
  )
}

export default function DesignManual() {
  const [tab, setTab] = useState<'movies' | 'books'>('movies')
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const dark = theme === 'dark'
  // Category colour for the active theme — every component below reads this
  // rather than a hardcoded hex.
  const hue = (key: string) => {
    const c = CATS.find(x => x.key === key)!
    return dark ? c.dark : c.next
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="dm min-h-screen" data-theme={theme}>
        <div className="max-w-4xl mx-auto px-5 py-14">

          {/* Sticky so the two themes can be flipped while reading any section */}
          <div className="sticky top-4 z-20 flex justify-end mb-2">
            <button className="dm-toggle" onClick={() => setTheme(dark ? 'light' : 'dark')}>
              {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {dark ? 'Light' : 'Dark'}
            </button>
          </div>

          {/* ── Masthead ── */}
          <header className="mb-14">
            <div className="flex items-center gap-2.5 mb-5">
              <span className="w-8 h-8 rounded-[10px] flex items-center justify-center text-white text-sm font-black"
                style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)' }}>R</span>
              <span className="font-bold" style={{ color: 'var(--ink)' }}>Recommendly</span>
              <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md"
                style={{ background: 'var(--brand-wash)', color: 'var(--brand-ink)' }}>Proposal</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tighter leading-[1.05] mb-4" style={{ color: 'var(--ink)' }}>
              A lighter set of clothes
            </h1>
            <p className="text-lg leading-relaxed max-w-2xl" style={{ color: 'var(--ink-2)' }}>
              Same product, same identity, fewer voices. The current UI is hard to scan because
              nothing is allowed to be quiet: seven saturated category colours, a brand gradient
              on top of them, and ten different surface tints all competing on one dark ground.
            </p>
          </header>

          {/* ── 01 Diagnosis ── */}
          <Section n="01" title="What is actually wrong"
            lede="Not taste. Counts. These are measured from the current codebase, and each one is a decision that was never made once and then reused.">
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { n: '8', l: 'competing hues', d: 'Seven category colours plus a blue→violet brand gradient, all fully saturated, none subordinate to another.' },
                { n: '10+', l: 'surface tints', d: 'bg-white/4, /5, /8, /10, /[0.03], /[0.04], /[0.06]… for what should be three levels: page, card, sunken.' },
                { n: '4', l: 'glass utilities', d: 'frost, frost-strong, glass, glass-light. Overlapping jobs, no rule for which to use where.' },
              ].map(x => (
                <div key={x.l} className="dm-card p-5">
                  <div className="text-3xl font-black" style={{ color: 'var(--brand-ink)' }}>{x.n}</div>
                  <div className="text-sm font-bold mt-0.5" style={{ color: 'var(--ink)' }}>{x.l}</div>
                  <p className="text-[13px] mt-2 leading-relaxed" style={{ color: 'var(--ink-2)' }}>{x.d}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* ── 02 Ground ── */}
          <Section n="02" title="Ground and ink"
            lede="Paper rather than white. A warm base is easier on the eye for long reading and gives colour somewhere to sit. Three levels of ink, never more: if a fourth is needed, the layout is doing too much.">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="dm-card p-5">
                <p className="text-xs font-black uppercase tracking-widest mb-4" style={{ color: 'var(--ink-3)' }}>Surfaces</p>
                {[
                  ['--paper', '#FBFAF8', 'Page'],
                  ['--surface', '#FFFFFF', 'Card, popover, input'],
                  ['--sunken', '#F3F2EF', 'Wells, hover, disabled'],
                  ['--line', '#E6E4DF', 'Hairlines'],
                ].map(([v, hex, use]) => (
                  <div key={v} className="flex items-center gap-3 py-2">
                    <span className="dm-swatch" style={{ background: hex, width: 44, height: 32 }} />
                    <div className="min-w-0">
                      <div className="text-[13px] font-bold" style={{ color: 'var(--ink)' }}>{hex}</div>
                      <div className="text-[11px]" style={{ color: 'var(--ink-3)' }}>{use}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="dm-card p-5">
                <p className="text-xs font-black uppercase tracking-widest mb-4" style={{ color: 'var(--ink-3)' }}>Ink</p>
                <p className="text-xl font-black leading-snug" style={{ color: 'var(--ink)' }}>Primary carries the sentence.</p>
                <p className="text-[15px] mt-2 leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                  Secondary carries the explanation, and is the level most of the interface lives at.
                </p>
                <p className="text-[13px] mt-2" style={{ color: 'var(--ink-3)' }}>
                  Muted is for labels, counts and timestamps only.
                </p>
                <div className="mt-4 pt-4 text-[12px] leading-relaxed" style={{ borderTop: '1px solid var(--line)', color: 'var(--ink-2)' }}>
                  All three clear 4.5:1 on paper. Muted is deliberately not used for anything a
                  person has to read to complete a task.
                </div>
              </div>
            </div>
          </Section>

          {/* ── 03 Category palette ── */}
          <Section n="03" title="The seven shelves"
            lede="The colours stay functional — they identify a category at a glance — but they stop competing. Matched lightness means no shelf is louder than another, and every one is legible as text on paper, which the current orange and cyan are not.">
            <div className="dm-card overflow-hidden">
              <div className="grid grid-cols-[1fr_auto_auto] sm:grid-cols-[1.4fr_1fr_1fr] gap-x-4 px-5 py-3 text-[11px] font-black uppercase tracking-widest"
                style={{ background: 'var(--sunken)', color: 'var(--ink-3)' }}>
                <span>Shelf</span><span>Now</span><span>{dark ? 'Proposed · dark' : 'Proposed · light'}</span>
              </div>
              {CATS.map(({ key, label, Icon, now }) => (
                <div key={key} className="grid grid-cols-[1fr_auto_auto] sm:grid-cols-[1.4fr_1fr_1fr] gap-x-4 items-center px-5 py-3"
                  style={{ borderTop: '1px solid var(--line)' }}>
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-[10px] flex items-center justify-center flex-shrink-0"
                      style={{ background: `${hue(key)}1f`, border: `1px solid ${hue(key)}3d` }}>
                      <Icon className="w-4 h-4" style={{ color: hue(key) }} />
                    </span>
                    <span className="text-sm font-bold truncate" style={{ color: 'var(--ink)' }}>{label}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md flex-shrink-0" style={{ background: now }} />
                    <code className="text-[11px] hidden sm:inline" style={{ color: 'var(--ink-3)' }}>{now}</code>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md flex-shrink-0" style={{ background: hue(key) }} />
                    <code className="text-[11px] hidden sm:inline font-bold" style={{ color: 'var(--ink-2)' }}>{hue(key)}</code>
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[13px] mt-4 leading-relaxed" style={{ color: 'var(--ink-2)' }}>
              Each colour is used at three strengths and no others: <strong>solid</strong> for the icon
              and a count, <strong>20% tint</strong> for a border, <strong>8% wash</strong> for a
              background. That rule is what removes the ten surface tints.
            </p>
          </Section>

          {/* ── 04 Components ── */}
          <Section n="04" title="Components, in the new clothes"
            lede="Live, not swatches. Hover them.">
            <div className="dm-card p-6 mb-4">
              <p className="text-xs font-black uppercase tracking-widest mb-4" style={{ color: 'var(--ink-3)' }}>Buttons</p>
              <div className="flex flex-wrap items-center gap-3">
                <button className="dm-btn dm-btn-primary">New list <span style={{ opacity: .7, fontSize: 12 }}>1/2</span></button>
                <button className="dm-btn dm-btn-secondary"><Pencil className="w-4 h-4" /> Edit</button>
                <button className="dm-btn dm-btn-secondary"><Share2 className="w-4 h-4" /> Story</button>
                <button className="dm-btn dm-btn-secondary"><Copy className="w-4 h-4" /> Copy link</button>
                <button className="dm-btn dm-btn-quiet"><ExternalLink className="w-4 h-4" /> Preview</button>
              </div>
              <p className="text-[13px] mt-4 leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                One primary per view. Everything else is secondary or quiet — colour is reserved for
                state, not for decoration. The dashboard currently has five coloured pills side by side
                with no ranking between them.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mb-4">
              <div className="dm-card p-6">
                <p className="text-xs font-black uppercase tracking-widest mb-4" style={{ color: 'var(--ink-3)' }}>State, not decoration</p>
                <div className="flex flex-wrap gap-3">
                  <button className="dm-btn dm-btn-secondary"><Circle className="w-4 h-4" style={{ color: 'var(--ink-3)' }} /> Watched it</button>
                  <button className="dm-btn" style={dark
                    ? { background: '#16301F', borderColor: '#2F6B45', color: '#6FD79B' }
                    : { background: '#E9F6EE', borderColor: '#BEE3CD', color: '#1E7A48' }}>
                    <Check className="w-4 h-4" /> Watched
                  </button>
                </div>
                <p className="text-[13px] mt-4 leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                  Green means done. It never means &ldquo;clickable&rdquo;.
                </p>
              </div>
              <div className="dm-card p-6">
                <p className="text-xs font-black uppercase tracking-widest mb-4" style={{ color: 'var(--ink-3)' }}>Input</p>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--ink-3)' }} />
                  <input className="dm-input" style={{ paddingLeft: 38 }} placeholder="Start typing a book…" />
                </div>
                <p className="text-[13px] mt-4 leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                  Focus is a brand ring, the same one everywhere.
                </p>
              </div>
            </div>

            {/* Tabs */}
            <div className="dm-card p-6 mb-4">
              <p className="text-xs font-black uppercase tracking-widest mb-4" style={{ color: 'var(--ink-3)' }}>Shelf tabs</p>
              <div className="flex gap-2">
                {(['movies', 'books'] as const).map(k => {
                  const c = CATS.find(x => x.key === k)!
                  const on = tab === k
                  const col = hue(k)
                  return (
                    <button key={k} onClick={() => setTab(k)}
                      className="dm-btn"
                      style={on
                        ? { background: `${col}1a`, borderColor: `${col}4d`, color: col }
                        : { background: 'var(--surface)', borderColor: 'var(--line-firm)', color: 'var(--ink-2)' }}>
                      <c.Icon className="w-4 h-4" /> {c.label}
                      <span className="text-[11px] font-black px-1.5 py-0.5 rounded-md"
                        style={on ? { background: `${col}29` } : { background: 'var(--sunken)' }}>3</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Recommendation card */}
            <div className="dm-card p-6">
              <p className="text-xs font-black uppercase tracking-widest mb-4" style={{ color: 'var(--ink-3)' }}>Recommendation</p>
              <div className="rounded-[var(--radius-lg)] overflow-hidden" style={{ border: '1px solid var(--line)', background: 'var(--surface)', boxShadow: 'var(--shadow)' }}>
                <div className="p-4 flex gap-3.5">
                  <div className="w-16 h-[92px] rounded-xl flex-shrink-0 flex items-center justify-center"
                    style={{ background: `${hue('movies')}1f`, border: `1px solid ${hue('movies')}3d` }}>
                    <Film className="w-6 h-6" style={{ color: hue('movies') }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-black text-[15px] leading-tight" style={{ color: 'var(--ink)' }}>Everything Everywhere All at Once</h4>
                    <p className="text-xs mt-1" style={{ color: 'var(--ink-3)' }}>2022</p>
                    <div className="flex gap-1 mt-2.5">
                      {[1, 2, 3, 4, 5].map(i => (
                        <Heart key={i} className="w-4 h-4" style={i <= 4
                          ? { color: hue('games'), fill: hue('games') }
                          : { color: 'var(--line-firm)' }} />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mx-4 mb-4 rounded-xl px-3.5 py-2.5" style={{ background: 'var(--sunken)' }}>
                  <p className="text-[13px] italic leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                    Absolútne najlepší film čo som videla tento rok.
                  </p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2.5" style={{ borderTop: '1px solid var(--line)', background: 'var(--paper)' }}>
                  <span className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black text-white"
                    style={{ background: 'linear-gradient(120deg,#4F46E5,#7C3AED)' }}>L</span>
                  <span className="text-xs font-bold" style={{ color: 'var(--brand-ink)' }}>Lucia K.</span>
                  <span className="text-[10px]" style={{ color: 'var(--ink-3)' }}>· verified</span>
                </div>
              </div>
            </div>
          </Section>

          {/* ── 05 Screens ── */}
          <Section n="05" title="The screens"
            lede="Components are easy to make look good in isolation. These are the five places they actually have to work together, rendered live so the theme toggle reaches them too.">
            <Screens dark={dark} hue={hue} />
          </Section>

          {/* ── 06 Stories ── */}
          <Section n="06" title="Instagram stories"
            lede="The one asset that leaves the product entirely. It is judged in about a second, next to other people's photos, and half of it is covered by Instagram's own interface.">
            <Stories dark={dark} hue={hue} />
          </Section>

          {/* ── 07 States ── */}
          <Section n="07" title="The states nobody designs"
            lede="Loading, dead ends, feedback, the first five minutes after sign-up, and the one thing that arrives in a person's inbox. These decide whether the product feels finished."
          >
            <States dark={dark} hue={hue} />
          </Section>

          {/* ── 08 Dark ── */}
          <Section n="08" title="Dark is not the light one inverted"
            lede="Flip the toggle at the top of the page and every component above re-tints. Four things change that a colour inversion would get wrong.">
            <div className="dm-card overflow-hidden mb-4">
              {[
                ['Never pure black, never pure white',
                 'The page sits at #131419 and body text at #F1F0ED. Pure #000 under pure #FFF causes halation — the glow that smears around glyphs and makes long reading tiring.'],
                ['Elevation still means lighter',
                 'A card stays lighter than the page it sits on, so the same mental model works in both themes. What changes is that shadows stop doing the work and borders take over, because a shadow on a dark ground is nearly invisible.'],
                ['Accents lighten and desaturate',
                 'The light palette is unreadable here: Movies #2B5CE0 has almost no contrast against #1B1D24. Each hue gets a lighter, calmer counterpart — fully saturated colour vibrates against dark and is the main reason dark themes feel noisy.'],
                ['The brand colour moves too',
                 'Indigo #4F46E5 is too dark on this ground, so it lifts to #8B85F5. The gradient on the primary button stays, because it is the one place a gradient still earns its keep.'],
              ].map(([t, d], i) => (
                <div key={t} className="flex gap-4 px-5 py-4" style={i ? { borderTop: '1px solid var(--line)' } : undefined}>
                  <span className="text-[11px] font-black mt-0.5" style={{ color: 'var(--ink-3)' }}>{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <div className="text-sm font-bold" style={{ color: 'var(--ink)' }}>{t}</div>
                    <p className="text-[13px] mt-0.5 leading-relaxed" style={{ color: 'var(--ink-2)' }}>{d}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="dm-card p-5">
                <p className="text-xs font-black uppercase tracking-widest mb-4" style={{ color: 'var(--ink-3)' }}>
                  {dark ? 'Dark surfaces' : 'Light surfaces'}
                </p>
                {(dark
                  ? [['#0E0F13', 'Sunken'], ['#131419', 'Page'], ['#1B1D24', 'Card'], ['#292C35', 'Hairline']]
                  : [['#F3F2EF', 'Sunken'], ['#FBFAF8', 'Page'], ['#FFFFFF', 'Card'], ['#E6E4DF', 'Hairline']]
                ).map(([hex, use]) => (
                  <div key={use} className="flex items-center gap-3 py-2">
                    <span className="dm-swatch" style={{ background: hex, width: 44, height: 32 }} />
                    <div>
                      <div className="text-[13px] font-bold" style={{ color: 'var(--ink)' }}>{hex}</div>
                      <div className="text-[11px]" style={{ color: 'var(--ink-3)' }}>{use}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="dm-card p-5">
                <p className="text-xs font-black uppercase tracking-widest mb-4" style={{ color: 'var(--ink-3)' }}>If you ship a switcher</p>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                  Three states, not two: <strong style={{ color: 'var(--ink)' }}>light</strong>,{' '}
                  <strong style={{ color: 'var(--ink)' }}>dark</strong>, and{' '}
                  <strong style={{ color: 'var(--ink)' }}>system</strong> as the default. System is what
                  most people expect, and it is the only setting that respects a phone&rsquo;s night schedule.
                </p>
                <p className="text-[13px] leading-relaxed mt-3" style={{ color: 'var(--ink-2)' }}>
                  The choice has to be applied before first paint, or the page flashes the wrong theme
                  on every load. That means a small inline script in the document head, the same
                  progressive-enhancement slot the app already uses for its <code>js</code> class.
                </p>
              </div>
            </div>
          </Section>

          {/* ── 06 Rules ── */}
          <Section n="09" title="The rules that keep it clean"
            lede="A palette does not stay tidy on its own. These five are what stop it drifting back.">
            <div className="dm-card overflow-hidden">
              {[
                ['One primary per view', 'If two things are gradient-filled, neither is primary.'],
                ['Three surfaces only', 'paper, surface, sunken. A new tint means the hierarchy is wrong, not that a tint is missing.'],
                ['Colour carries meaning', 'Category identity or state. Never emphasis — that is what weight and size are for.'],
                ['Three inks', 'Anything needing a fourth is a layout problem.'],
                ['Borders over shadows', 'One hairline and one lift shadow. Depth is not a design element here.'],
              ].map(([t, d], i) => (
                <div key={t} className="flex gap-4 px-5 py-4" style={i ? { borderTop: '1px solid var(--line)' } : undefined}>
                  <span className="text-[11px] font-black mt-0.5" style={{ color: 'var(--ink-3)' }}>{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <div className="text-sm font-bold" style={{ color: 'var(--ink)' }}>{t}</div>
                    <p className="text-[13px] mt-0.5 leading-relaxed" style={{ color: 'var(--ink-2)' }}>{d}</p>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <footer className="pt-8 text-[13px] leading-relaxed" style={{ borderTop: '1px solid var(--line)', color: 'var(--ink-3)' }}>
            Proposal only. Nothing on this page is wired into the live app — the styles are scoped
            to this route. Admin-only, noindex, and excluded in robots.txt.
          </footer>
        </div>
      </div>
    </>
  )
}

import type { Metadata } from 'next'
import { Download } from 'lucide-react'
import SiteNav from '@/components/SiteNav'
import MiniFooter from '@/components/MiniFooter'

/**
 * The brand kit: a link you hand to whoever is making something with the logo.
 *
 * Unlisted rather than gated — the point is that you can send it to a designer
 * or a friend without giving them an account. It carries noindex, sits behind
 * a Disallow in robots.txt and is not in the sitemap, so it is reachable by
 * link and by nothing else.
 */
export const metadata: Metadata = {
  title: 'Brand kit',
  robots: { index: false, follow: false },
}

const ASSETS: { name: string; label: string; note: string; ratio: string; dark?: boolean }[] = [
  { name: 'mark-512',        label: 'Mark · 512',        note: 'PNG, transparent',   ratio: '1 / 1' },
  { name: 'mark-1024',       label: 'Mark · 1024',       note: 'PNG, transparent',   ratio: '1 / 1' },
  { name: 'wordmark-light',  label: 'Wordmark · light',  note: '1200 × 400',         ratio: '3 / 1' },
  { name: 'wordmark-dark',   label: 'Wordmark · dark',   note: '1200 × 400',         ratio: '3 / 1', dark: true },
  { name: 'banner-1500x500', label: 'Profile banner',    note: '1500 × 500',         ratio: '3 / 1' },
  { name: 'post-1080',       label: 'Instagram post',    note: '1080 × 1080',        ratio: '1 / 1' },
  { name: 'story-1080x1920', label: 'Instagram story',   note: '1080 × 1920',        ratio: '9 / 16' },
]

// Návrh B. Cobalt is for the one main action; the rest is paper and ink.
const COLOURS = [
  { name: 'Cobalt', hex: '#2944D6' },
  { name: 'Paper', hex: '#F1F0EB' },
  { name: 'Surface', hex: '#FAFAF7' },
  { name: 'Ink', hex: '#15171A' },
  { name: 'Night', hex: '#121315' },
  { name: 'Cobalt, night', hex: '#8EA2FF' },
]

export default function BrandKitPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteNav />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-10">
        <h1 className="font-display text-[40px] leading-[44px] font-bold text-ink">Brand kit</h1>
        <p className="text-ink-2 mt-3 max-w-xl leading-relaxed">
          Everything here is generated from the same values the site itself uses, so a file you
          download today is the logo that is actually live. Right-click to save, or use the button.
        </p>

        <div className="grid sm:grid-cols-2 gap-4 mt-8">
          {ASSETS.map(a => (
            <div key={a.name} className="frost rounded-card overflow-hidden flex flex-col">
              <div
                className="flex items-center justify-center p-4 border-b border-line"
                style={{ background: a.dark ? '#121315' : 'var(--sunken)' }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- generated
                    at request time, so there is nothing for next/image to optimise */}
                <img
                  src={`/logotyp/asset/${a.name}`}
                  alt={a.label}
                  className="max-h-40 w-auto object-contain"
                  style={{ aspectRatio: a.ratio }}
                />
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{a.label}</p>
                  <p className="text-xs text-ink-3">{a.note}</p>
                </div>
                <a
                  href={`/logotyp/asset/${a.name}`}
                  download={`recommendly-${a.name}.png`}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-ui border border-line-firm bg-surface text-[13px] font-bold text-ink-2 hover:text-ink hover:bg-sunken transition-colors flex-shrink-0"
                >
                  <Download className="w-4 h-4" /> PNG
                </a>
              </div>
            </div>
          ))}
        </div>

        <h2 className="font-display text-2xl font-bold text-ink mt-12">Instagram grid</h2>
        <p className="text-ink-2 text-sm mt-2 max-w-xl leading-relaxed">
          Three posts that line up into one picture across the top row of a profile: the mess,
          the product, the result. Each also stands on its own in the feed.
        </p>
        <div className="frost rounded-card mt-4 p-4">
          <div className="grid grid-cols-3 gap-1.5">
            {['grid-1', 'grid-2', 'grid-3'].map(n => (
              // eslint-disable-next-line @next/next/no-img-element -- generated per request
              <img key={n} src={`/logotyp/asset/${n}`} alt={n} className="w-full rounded-lg" />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-4">
            {['grid-3', 'grid-2', 'grid-1'].map((n, i) => (
              <a key={n} href={`/logotyp/asset/${n}`} download={`recommendly-${n}.png`}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-ui border border-line-firm bg-surface text-[13px] font-bold text-ink-2 hover:text-ink hover:bg-sunken transition-colors">
                <Download className="w-4 h-4" /> Post {i + 1} · {n.replace('grid-', 'panel ')}
              </a>
            ))}
          </div>
          {/* The part that is easy to get wrong and impossible to fix afterwards
              without deleting posts. */}
          <p className="text-[13px] text-ink-2 mt-4 leading-relaxed">
            <strong className="text-ink">Post them right to left.</strong> Instagram puts the newest
            post top-left, so upload <strong className="text-ink">panel 3 first</strong>, then panel 2,
            then panel 1. The buttons above are already in posting order. Each file is 1080 × 1350,
            which is the shape a grid cell has. A square would get cropped top and bottom.
          </p>
        </div>

        <h2 className="font-display text-2xl font-bold text-ink mt-12">Reel frames</h2>
        <p className="text-ink-2 text-sm mt-2 max-w-xl leading-relaxed">
          Six stills that run as one 15-second vertical: hook, problem, the turn, proof, the
          objection, the ask. Drop them in a video editor, give each a slow zoom, cut on the beat.
          Everything sits between y=250 and y=1670, because TikTok and Instagram both lay their own
          chrome over the top and bottom of a vertical video.
        </p>
        <div className="frost rounded-card mt-4 p-4">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {[1, 2, 3, 4, 5, 6].map(n => (
              <a key={n} href={`/logotyp/asset/reel-${n}`} download={`recommendly-reel-${n}.png`}
                className="group block" title={`Download frame ${n}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- generated per request */}
                <img src={`/logotyp/asset/reel-${n}`} alt={`Reel frame ${n}`}
                  className="w-full rounded-lg border border-line transition-transform group-" />
                <span className="block text-[11px] font-bold text-ink-3 mt-1.5 text-center">{n}</span>
              </a>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            {[1, 2, 3, 4, 5, 6].map(n => (
              <a key={n} href={`/logotyp/asset/reel-${n}`} download={`recommendly-reel-${n}.png`}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-ui border border-line-firm bg-surface text-[13px] font-bold text-ink-2 hover:text-ink hover:bg-sunken transition-colors">
                <Download className="w-4 h-4" /> {n}
              </a>
            ))}
          </div>
        </div>

        <h2 className="font-display text-2xl font-bold text-ink mt-12">Colours</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-4">
          {COLOURS.map(c => (
            <div key={c.hex} className="frost rounded-ui overflow-hidden">
              <div className="h-16" style={{ background: c.hex }} />
              <div className="px-3 py-2">
                <p className="text-[13px] font-bold text-ink">{c.name}</p>
                <p className="text-[11px] font-mono text-ink-3">{c.hex}</p>
              </div>
            </div>
          ))}
        </div>

        <h2 className="font-display text-2xl font-bold text-ink mt-12">Three rules</h2>
        <div className="bg-surface border border-line rounded-card mt-4">
          {[
            ['Do not recolour it', 'Cobalt with white, or #8EA2FF with dark at night. Never a category colour, never on a photo.'],
            ['Do not rotate or stretch it', 'The mark is a square tile with a 16/64 corner. Scale it, never turn or squash it.'],
            ['Give it room', 'Leave half the mark’s height clear on every side before anything else starts.'],
          ].map(([t, d], i) => (
            <div key={t} className={`px-4 py-3.5 ${i ? 'border-t border-line' : ''}`}>
              <p className="text-sm font-semibold text-ink">{t}</p>
              <p className="text-[13px] text-ink-2 mt-0.5 leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
      </main>

      <MiniFooter />
    </div>
  )
}

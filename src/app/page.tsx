import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { CATEGORY_META } from '@/lib/categories'
import UsernameChecker from '@/components/landing/UsernameChecker'
import SiteNav from '@/components/SiteNav'
import ScrollReveal from '@/components/landing/ScrollReveal'
import RotatingWord from '@/components/landing/RotatingWord'
import { InstagramIcon } from '@/components/ui/BrandIcons'
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '@/lib/social'
import Faq from '@/components/landing/Faq'
import type { Category } from '@/types'
import type { Metadata } from 'next'
import JsonLd from '@/components/JsonLd'
import { FAQ_ITEMS } from '@/lib/faq'
import { Wordmark } from '@/components/ui/Logo'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL?.startsWith('https')
  ? process.env.NEXT_PUBLIC_APP_URL
  : 'https://rcmndly.com'

// Self-referencing canonical: the landing page is reachable via campaign
// params and a trailing slash, and without this each variant is a candidate
// for indexing in its own right.
export const metadata: Metadata = { alternates: { canonical: '/' } }

const JSONLD = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${APP_URL}/#website`,
    name: 'Recommendly',
    url: APP_URL,
    description:
      'One link collects every movie, series, book, game, podcast and place recommendation from your friends. No account needed on their side.',
    inLanguage: 'en',
    image: `${APP_URL}/opengraph-image`,
    sameAs: [INSTAGRAM_URL],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${APP_URL}/#app`,
    name: 'Recommendly',
    url: APP_URL,
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'Any',
    image: `${APP_URL}/opengraph-image`,
    screenshot: `${APP_URL}/opengraph-image`,
    browserRequirements: 'Requires JavaScript',
    description:
      'A personal recommendation inbox. Share one link and friends send you movies, series, books, music, games, podcasts and places without creating an account.',
    featureList: [
      'One shareable link per list',
      'Friends recommend without an account',
      'Movies, series, books, music, games, podcasts and places',
      'Personal library of what you finished',
      'Rate recommendations and keep notes',
    ],
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${APP_URL}/#faq`,
    mainEntity: FAQ_ITEMS.map(item => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  },
]

// ── Shared UI kit ──
function Section({ id, children, className = '' }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`max-w-4xl mx-auto px-4 scroll-mt-24 ${className}`}>
      {children}
    </section>
  )
}

// The inbox, exactly as the manual draws it: what a visitor is signing up
// to get, shown before anything is explained.
const DEMO_ROWS: { title: string; note: string; meta: string; cat: Category; poster: string; isNew: boolean; score?: string }[] = [
  { title: 'Severance',     note: 'the office scenes are so you',                meta: 'Series · 2022 · from Anna',  cat: 'series', poster: '#2F3A3A', isNew: true },
  { title: 'Piranesi',      note: 'short, strange, you\u2019ll finish it in a weekend', meta: 'Book · 2020 · from Tomáš', cat: 'books', poster: '#6B5A3A', isNew: true },
  { title: 'Blue Prince',   note: 'puzzle house. bring a notebook',              meta: 'Game · 2025 · from Marek',   cat: 'games',  poster: '#2D4E6E', isNew: false, score: '8/10' },
]

function DemoInbox() {
  return (
    <div className="w-full bg-surface border border-line rounded-card overflow-hidden">
      <div className="flex justify-between items-center p-4">
        <span className="font-display font-bold text-[22px] text-ink" style={{ letterSpacing: '-0.02em' }}>Inbox</span>
        <span className="font-mono text-xs text-ink-3">2 new</span>
      </div>
      {DEMO_ROWS.map(r => (
        <div key={r.title} className="flex items-center gap-3.5 px-4 py-3.5 border-t border-line">
          <span aria-hidden className={`w-2 h-2 rounded-full flex-shrink-0 ${r.isNew ? 'bg-brand' : ''}`} />
          <span aria-hidden className="w-11 h-16 rounded-lg flex-shrink-0" style={{ background: r.poster }} />
          <span className="flex flex-col gap-[3px] flex-1 min-w-0">
            <span className={`font-semibold text-base truncate ${r.isNew ? 'text-ink' : 'text-ink-2'}`}>{r.title}</span>
            <span className="text-sm text-ink-2 truncate">{r.note}</span>
            <span className="font-mono text-xs text-ink-3 truncate">{r.meta}</span>
          </span>
          {r.score
            ? <span className="px-2.5 py-1 rounded-full bg-paper border border-line font-mono text-[13px] text-ink flex-shrink-0">{r.score}</span>
            : <span aria-hidden className="w-[22px] h-[22px] rounded-md flex-shrink-0" style={{ background: CATEGORY_META[r.cat].accent }} />}
        </div>
      ))}
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="relative min-h-screen text-ink overflow-x-hidden">
      <JsonLd data={JSONLD} />
      <SiteNav sections />

      <main className="relative z-10">

        {/* ══ 1 · The claim, and the ask. Nothing else above the fold. ══ */}
        <Section id="claim" className="pt-14 pb-16 sm:pt-24 sm:pb-24">
          {/* The line a friend actually says, in their voice, before the page
              says anything in its own. */}
          <p className="animate-fade-in-up text-ink-2 text-xl sm:text-2xl mb-5">
            &ldquo;You have to{' '}
            <RotatingWord words={['watch this.', 'read this.', 'play this.', 'hear this.', 'go there.']} />
            &rdquo;
          </p>
          <h1 className="animate-fade-in-up font-display font-bold text-ink max-w-3xl text-balance"
            style={{ fontSize: 'clamp(2.6rem, 7.4vw, 4.75rem)', lineHeight: 0.98, letterSpacing: '-0.03em', animationDelay: '0.08s' }}>
            Your friends&rsquo; best recommendations are buried in your chats.
          </h1>
          <p className="animate-fade-in-up text-ink text-lg sm:text-xl max-w-xl leading-[1.55] mt-6 text-pretty"
            style={{ animationDelay: '0.15s' }}>
            Recommendly gives you one link that collects them instead.
          </p>

          <div className="animate-fade-in-up max-w-md mt-9" style={{ animationDelay: '0.25s' }}>
            <UsernameChecker />
            <p className="text-sm text-ink-2 mt-1">Free. Your friends never need an account.</p>
          </div>
        </Section>

        {/* ══ 2 · One picture instead of a paragraph. ══ */}
        <div className="border-y border-line bg-surface/50">
          <Section id="demo" className="py-14 sm:py-20">
            <ScrollReveal className="reveal-wow">
              <div className="grid sm:grid-cols-[1fr_auto_1.35fr] gap-6 sm:gap-10 items-center">
                {/* Before. min-w-0 on both columns: a grid item is as wide as
                    its longest row otherwise, and truncate never gets to act. */}
                <div className="min-w-0">
                  <p className="font-mono text-xs uppercase tracking-[0.06em] text-ink-3 mb-3">Today</p>
                  <div className="flex flex-col gap-2">
                    {['watch severance!!', 'that book i told u about', 'the place from yesterday', 'ok but seriously watch it'].map((t, i) => (
                      <span key={t}
                        className="text-sm px-3.5 py-2 rounded-2xl self-start bg-surface border border-line text-ink-2"
                        style={{ marginLeft: i % 2 ? 26 : 0, opacity: 1 - i * 0.19 }}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <ArrowRight className="w-6 h-6 mx-auto text-ink-3 rotate-90 sm:rotate-0" />

                {/* After */}
                <div className="min-w-0">
                  <p className="font-mono text-xs uppercase tracking-[0.06em] text-ink-3 mb-3">With one link</p>
                  <DemoInbox />
                </div>
              </div>
            </ScrollReveal>
          </Section>
        </div>

        {/* ══ 3 · Three beats on one line, not three cards. ══ */}
        <Section id="how-it-works" className="py-14 sm:py-20">
          <div className="grid sm:grid-cols-3 gap-8 sm:gap-10">
            {[
              ['Claim your link', 'Pick a username. That is the whole setup.'],
              ['Drop it anywhere', 'Bio, group chat, a reply to \u201cany tips?\u201d'],
              ['Watch them land', 'With a poster and a note about why.'],
            ].map(([t, d], i) => (
              <ScrollReveal key={t} className="reveal-wow border-t border-line pt-5" delay={i * 110}>
                <span className="font-mono text-xs text-ink-3">{String(i + 1).padStart(2, '0')}</span>
                <h2 className="font-display text-2xl font-bold text-ink mt-2">{t}</h2>
                <p className="text-base text-ink-2 mt-1.5 leading-relaxed">{d}</p>
              </ScrollReveal>
            ))}
          </div>
        </Section>

        {/* ══ 4 · Ask again, then stop. ══ */}
        <div className="border-t border-line bg-surface/50">
          <Section className="py-16 sm:py-24">
            <ScrollReveal className="reveal-zoom">
              <h2 className="font-display font-bold text-ink text-balance max-w-2xl"
                style={{ fontSize: 'clamp(2rem, 5vw, 2.75rem)', lineHeight: 1.05 }}>
                Take your name before someone else does.
              </h2>
              <div className="max-w-md mt-7">
                <UsernameChecker />
              </div>
              <Link href="/auth/register"
                className="inline-flex items-center gap-1.5 mt-4 text-sm font-semibold text-ink underline underline-offset-4 decoration-line-firm hover:decoration-current">
                Or create your account directly <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </ScrollReveal>
          </Section>
        </div>

        {/* FAQ stays, below the close: the argument is finished by then, and
            removing it would give up the FAQPage rich result in search. */}
        <Section id="faq" className="py-14 sm:py-20">
          <h2 className="font-display text-[28px] font-bold text-ink mb-6">Quick questions</h2>
          <ScrollReveal className="reveal-wow max-w-2xl">
            <Faq />
          </ScrollReveal>
        </Section>

        {/* ── Footer ── */}
        {/* Full-bleed: the footer is the floor of the page, so it spans the
            viewport and only its padding holds the content off the edges. */}
        <footer className="border-t border-line bg-surface">
          <div className="w-full px-5 sm:px-8 py-9 flex flex-col sm:flex-row items-center justify-between gap-4">
            <Wordmark size={18} className="shrink-0" />
            <p className="text-xs text-ink-3 text-center">
              © 2026 Recommendly · This product uses the TMDB API but is not endorsed or certified by TMDB.
            </p>
            {/* shrink-0 so the long attribution line cannot squeeze the links
                into two rows before the copyright itself wraps. */}
            <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 shrink-0">
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-2 hover:text-ink transition-colors">
                <InstagramIcon className="w-4 h-4" /> @{INSTAGRAM_HANDLE}
              </a>
              <a href="mailto:hello@rcmndly.com" className="text-[13px] font-medium text-ink-2 hover:text-ink transition-colors">Contact</a>
              <Link href="/privacy"       className="text-[13px] font-medium text-ink-2 hover:text-ink transition-colors">Privacy</Link>
              <Link href="/terms"         className="text-[13px] font-medium text-ink-2 hover:text-ink transition-colors">Terms</Link>
              <Link href="/auth/login"    className="text-[13px] font-medium text-ink-2 hover:text-ink transition-colors">Sign in</Link>
              <Link href="/auth/register" className="text-[13px] font-medium text-ink-2 hover:text-ink transition-colors">Register</Link>
            </div>
          </div>
        </footer>

      </main>
    </div>
  )
}

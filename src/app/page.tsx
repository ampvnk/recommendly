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
import Logo from '@/components/ui/Logo'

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

export default function LandingPage() {
  return (
    <div className="relative min-h-screen text-ink overflow-x-hidden">
      <JsonLd data={JSONLD} />
      <SiteNav sections />

      <main className="relative z-10">

        {/* ══ 1 · The claim, and the ask. Nothing else above the fold. ══ */}
        <Section id="claim" className="pt-14 pb-16 sm:pt-20 sm:pb-20 text-center">
          {/* The line a friend actually says, in their voice, before the page
              says anything in its own. */}
          <p className="animate-fade-in-up font-black tracking-tighter leading-[1.1] text-ink mb-4"
            style={{ fontSize: 'clamp(1.5rem, 3.6vw, 2.25rem)' }}>
            &ldquo;You have to{' '}
            <RotatingWord words={['watch this.', 'read this.', 'play this.', 'hear this.', 'go there.']} />
            &rdquo;
          </p>
          <h1 className="animate-fade-in-up font-black tracking-tighter leading-[1.06] mx-auto max-w-3xl text-balance text-ink"
            style={{ fontSize: 'clamp(2.4rem, 6.5vw, 4rem)', animationDelay: '0.08s' }}>
            Your friends&rsquo; best recommendations are buried in your chats.
          </h1>
          <p className="animate-fade-in-up text-ink-2 text-lg sm:text-xl max-w-lg mx-auto leading-relaxed mt-6 text-pretty"
            style={{ animationDelay: '0.15s' }}>
            Recommendly gives you one link that collects them instead.
          </p>

          <div className="animate-fade-in-up max-w-md mx-auto mt-9 text-left" style={{ animationDelay: '0.25s' }}>
            <UsernameChecker />
            <p className="text-xs text-ink-3 mt-1">Free. Your friends never need an account.</p>
          </div>
        </Section>

        {/* ══ 2 · One picture instead of a paragraph. ══ */}
        <div className="border-y border-line bg-sunken">
          <Section id="demo" className="py-14 sm:py-20">
            <ScrollReveal className="reveal-wow">
              <div className="grid sm:grid-cols-[1fr_auto_1fr] gap-6 sm:gap-8 items-center">
                {/* Before */}
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.2em] text-ink-3 mb-3">Today</p>
                  <div className="flex flex-col gap-2">
                    {['watch severance!!', 'that book i told u about', 'the place from yesterday 🍕', 'ok but seriously watch it'].map((t, i) => (
                      <span key={t}
                        className="text-[13px] px-3.5 py-2 rounded-2xl self-start bg-surface border border-line text-ink-3"
                        style={{ marginLeft: i % 2 ? 26 : 0, opacity: 1 - i * 0.19 }}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <ArrowRight className="w-6 h-6 mx-auto text-ink-3 rotate-90 sm:rotate-0" />

                {/* After */}
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.2em] text-brand-ink mb-3">With one link</p>
                  <div className="rounded-2xl overflow-hidden bg-surface border border-line shadow-card">
                    {(['series', 'books', 'movies'] as Category[]).map((cat, i) => {
                      const m = CATEGORY_META[cat]
                      const [title, from] = [['Severance', 'Anna'], ['Atomic Habits', 'Lucy'], ['Dune: Part Two', 'Mark']][i]
                      return (
                        <div key={cat} className={`flex items-center gap-3 px-4 py-3 ${i ? 'border-t border-line' : ''}`}>
                          <span className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                            style={{ background: `color-mix(in srgb, ${m.accent} 10%, transparent)` }}>
                            <m.Icon className="w-4 h-4" style={{ color: m.accent }} />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-black text-ink truncate">{title}</span>
                            <span className="block text-xs text-ink-3">from {from}</span>
                          </span>
                        </div>
                      )
                    })}
                  </div>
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
              ['Drop it anywhere', 'Bio, group chat, a reply to “any tips?”'],
              ['Watch them land', 'With a poster and a note about why.'],
            ].map(([t, d], i) => (
              <ScrollReveal key={t} className="reveal-wow" delay={i * 110}>
                <span className="text-xs font-black text-brand-ink">{String(i + 1).padStart(2, '0')}</span>
                <h2 className="text-lg font-black text-ink mt-1.5">{t}</h2>
                <p className="text-[15px] text-ink-2 mt-1 leading-relaxed">{d}</p>
              </ScrollReveal>
            ))}
          </div>
        </Section>

        {/* ══ 4 · Ask again, then stop. ══ */}
        <div className="border-t border-line bg-sunken">
          <Section className="py-16 sm:py-20 text-center">
            <ScrollReveal className="reveal-zoom">
              <h2 className="font-black text-ink tracking-tight leading-[1.1] text-balance"
                style={{ fontSize: 'clamp(1.8rem, 4.2vw, 2.6rem)' }}>
                Take your name before someone else does.
              </h2>
              <div className="max-w-md mx-auto mt-7 text-left">
                <UsernameChecker />
              </div>
              <Link href="/auth/register"
                className="inline-flex items-center gap-1.5 mt-4 text-sm font-semibold text-brand-ink hover:underline">
                Or create your account directly <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </ScrollReveal>
          </Section>
        </div>

        {/* FAQ stays, below the close: the argument is finished by then, and
            removing it would give up the FAQPage rich result in search. */}
        <Section id="faq" className="py-14 sm:py-16">
          <h2 className="text-center text-lg font-black text-ink mb-6">Quick questions</h2>
          <ScrollReveal className="reveal-wow max-w-2xl mx-auto">
            <Faq />
          </ScrollReveal>
        </Section>

        {/* ── Footer ── */}
        {/* Full-bleed: the footer is the floor of the page, so it spans the
            viewport and only its padding holds the content off the edges. */}
        <footer className="border-t border-line bg-surface">
          <div className="w-full px-5 sm:px-8 py-9 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 shrink-0">
              <Logo size={28} />
              <span className="text-base font-bold text-ink">Recommendly</span>
            </div>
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

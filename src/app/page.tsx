import Link from 'next/link'
import {
  ArrowRight, Link2, Send, BellRing, Heart, Trophy, BookMarked, Sparkles,
} from 'lucide-react'
import { CATEGORY_META } from '@/lib/categories'
import UsernameChecker from '@/components/landing/UsernameChecker'
import SiteNav from '@/components/SiteNav'
import ScrollReveal from '@/components/landing/ScrollReveal'
import LiveDemo from '@/components/landing/LiveDemo'
import RotatingWord from '@/components/landing/RotatingWord'
import Faq from '@/components/landing/Faq'
import MouseGlow from '@/components/landing/MouseGlow'
import StoryShowcase from '@/components/landing/StoryShowcase'
import type { Category } from '@/types'
import type { Metadata } from 'next'
import JsonLd from '@/components/JsonLd'
import { FAQ_ITEMS } from '@/lib/faq'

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

const CATS: Category[] = ['movies', 'series', 'books', 'music', 'games', 'podcasts', 'places']

const CATEGORY_TAGLINES: Record<Category, string> = {
  movies:   'Friday night, sorted.',
  series:   'Your next binge, queued.',
  books:    'A shelf that grows itself.',
  music:    'Songs before they’re everywhere.',
  games:    'Co-op nights, planned.',
  podcasts: 'Commutes, upgraded.',
  places:   'Weekends, mapped.',
}

// ── Shared UI kit (unchanged look) ──
function Section({ id, children, className = '' }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`max-w-5xl mx-auto px-4 py-14 sm:py-20 scroll-mt-24 ${className}`}>
      {children}
    </section>
  )
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: React.ReactNode; sub?: string }) {
  return (
    <ScrollReveal className="reveal-wow text-center mb-10">
      {/* Marker-pen highlight rather than a bordered pill: the swash sits behind
          the lower half of the letters, the way a highlighter actually lands. */}
      <p className="inline-block mb-4 px-1.5 text-xs font-black uppercase tracking-[0.2em] text-blue-100"
        style={{ background: 'linear-gradient(to top, rgba(59,130,246,0.55) 0%, rgba(59,130,246,0.55) 52%, transparent 52%)' }}>
        {eyebrow}
      </p>
      <h2 className="font-black text-white tracking-tight leading-[1.1] text-balance" style={{ fontSize: 'clamp(2rem, 4.8vw, 3rem)' }}>
        {title}
      </h2>
      {sub && <p className="text-slate-300 max-w-xl mx-auto mt-4 text-base sm:text-lg leading-relaxed text-pretty">{sub}</p>}
    </ScrollReveal>
  )
}

function Cell({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`h-full p-5 sm:p-6 rounded-2xl border-2 border-white/10 bg-white/[0.05] backdrop-blur-xl shadow-lg shadow-black/20 transition-all hover:border-white/20 hover:bg-white/[0.07] ${className}`}>
      {children}
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="relative min-h-screen text-slate-100 overflow-x-hidden">
      <JsonLd data={JSONLD} />

      {/* ── Background blobs — static, blue/violet only ── */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[15%] -left-[10%] w-[60%] h-[60%] rounded-full blur-[160px]"
          style={{ background: 'rgba(37,99,235,0.22)' }} />
        <div className="absolute top-[10%] right-[-10%] w-[45%] h-[45%] rounded-full blur-[150px]"
          style={{ background: 'rgba(124,58,237,0.15)' }} />
        <div className="absolute bottom-[-15%] left-[20%] w-[55%] h-[55%] rounded-full blur-[180px]"
          style={{ background: 'rgba(29,78,216,0.18)' }} />
      </div>

      <MouseGlow />
      <SiteNav sections />

      <main className="relative z-10">

        {/* ══════════ HERO — the best algorithm is your friends ══════════ */}
        <Section id="claim" className="pt-12 lg:pt-16 pb-8 text-center">
          <h1 className="animate-fade-in-up font-black tracking-tighter leading-[1.02] mb-6 max-w-3xl mx-auto text-white text-balance"
            style={{ fontSize: 'clamp(3rem, 8.5vw, 5.5rem)' }}>
            &ldquo;You have to<br />
            <RotatingWord words={['watch this.', 'read this.', 'play this.', 'hear this.', 'go there.']} />&rdquo;
          </h1>

          <p className="animate-fade-in-up text-slate-300 text-lg sm:text-xl max-w-xl mx-auto leading-relaxed mb-9 text-pretty"
            style={{ animationDelay: '0.2s' }}>
            Recommendly turns those moments into your personal inbox for movies, books, games,
            music and places, collected behind <span className="text-white font-semibold">one link that&rsquo;s yours</span>.
          </p>

          <div className="animate-fade-in-up max-w-md mx-auto" style={{ animationDelay: '0.3s' }}>
            <UsernameChecker />
            <Link href="/auth/register"
              className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors">
              Or create your account directly <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </Section>

        {/* ══════════ LIVE DEMO — see it happen ══════════ */}
        <Section id="demo" className="pt-4">
          <SectionHead
            eyebrow="See it happen"
            title={<>Your friend taps your link. <span className="text-brand">You collect the gold.</span></>}
            sub="No app, no sign-up for them. Search, note, send. Watch it land:"
          />
          <ScrollReveal className="reveal-wow">
            <LiveDemo />
          </ScrollReveal>
        </Section>

        {/* ══════════ HOW IT WORKS — from “you have to” to “seen it” ══════════ */}
        <Section id="how-it-works">
          <SectionHead
            eyebrow="How it works"
            title={<>From &ldquo;you have to see this&rdquo;<br className="hidden sm:block" /> <span className="text-brand">to actually seeing it.</span></>}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { Icon: Link2,    title: 'Claim your link',   desc: 'Pick a username, make lists for what you collect: movie tips, café tips, anything.', accent: '#60a5fa' },
              { Icon: Send,     title: 'Drop it anywhere',  desc: 'Group chat, Instagram bio, a reply to “any suggestions?”. Friends open it and send recs in seconds.', accent: '#818cf8' },
              { Icon: BellRing, title: 'Never lose a tip',  desc: 'Every rec arrives with a poster, a personal note and where to stream it. Rate it when you’re done.', accent: '#a78bfa' },
            ].map((st, i) => (
              <ScrollReveal key={st.title} className="reveal-wow" delay={i * 130}>
                <Cell>
                  <span className="w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg"
                    style={{ background: `linear-gradient(135deg, ${st.accent}, ${st.accent}88)`, boxShadow: `0 8px 24px ${st.accent}33` }}>
                    <st.Icon className="w-5 h-5" />
                  </span>
                  <h3 className="text-lg font-black text-white mb-1.5">{st.title}</h3>
                  <p className="text-slate-300 text-[15px] leading-relaxed">{st.desc}</p>
                </Cell>
              </ScrollReveal>
            ))}
          </div>
        </Section>

        {/* ══════════ SEVEN SHELVES — one per taste ══════════ */}
        <Section>
          <SectionHead
            eyebrow="Seven shelves"
            title={<>Whatever they recommend, <span className="text-brand">there&rsquo;s a shelf for it.</span></>}
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {CATS.map((key, i) => {
              const m = CATEGORY_META[key]
              return (
                <ScrollReveal key={key} className="reveal-wow" delay={i * 80}>
                  <Cell className="text-center group hover:-translate-y-1 transition-transform">
                    <span className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center border-2 mb-3.5 transition-transform group-hover:scale-110"
                      style={{ background: `${m.accent}1f`, borderColor: `${m.accent}4d` }}>
                      <m.Icon className="w-6 h-6" style={{ color: m.accent }} />
                    </span>
                    <h3 className="text-base font-black text-white mb-1">{m.label}</h3>
                    <p className="text-[13px] text-slate-400 leading-snug">{CATEGORY_TAGLINES[key]}</p>
                  </Cell>
                </ScrollReveal>
              )
            })}
          </div>
        </Section>

        {/* ══════════ AFTER THE REC — library, hearts, badges ══════════ */}
        <Section>
          <SectionHead
            eyebrow="After you watch it"
            title={<>Seen it? <span className="text-brand">Make it count.</span></>}
            sub="Recommendly isn’t just an inbox. It remembers what you loved."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ScrollReveal className="reveal-wow">
              <Cell>
                <div className="flex items-center gap-2.5 mb-2">
                  <Heart className="w-5 h-5" style={{ color: '#fb7185', fill: '#fb7185' }} />
                  <h3 className="text-lg font-black text-white">Rate with hearts</h3>
                </div>
                <p className="text-[15px] text-slate-300 leading-relaxed mb-4">Five hearts for the ones that deserve it. Your friends see what landed.</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(h => <Heart key={h} className="w-5 h-5" style={{ color: '#fb7185', fill: '#fb7185' }} />)}
                </div>
              </Cell>
            </ScrollReveal>
            <ScrollReveal className="reveal-wow" delay={120}>
              <Cell>
                <div className="flex items-center gap-2.5 mb-2">
                  <BookMarked className="w-5 h-5 text-green-400" />
                  <h3 className="text-lg font-black text-white">Build your library</h3>
                </div>
                <p className="text-[15px] text-slate-300 leading-relaxed mb-4">Everything you’ve watched, read, played and visited, in one place and forever findable.</p>
                <p className="text-[13px] font-semibold text-slate-400 italic">“What was that show from last summer?” Solved.</p>
              </Cell>
            </ScrollReveal>
            <ScrollReveal className="reveal-wow" delay={240}>
              <Cell>
                <div className="flex items-center gap-2.5 mb-2">
                  <Trophy className="w-5 h-5 text-amber-400" />
                  <h3 className="text-lg font-black text-white">Earn badges</h3>
                </div>
                <p className="text-[15px] text-slate-300 leading-relaxed mb-4">Over 100 to unlock: for collecting, finishing, rating and the odd 2 a.m. recommendation.</p>
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-slate-400">37/108 earned</span>
                </div>
              </Cell>
            </ScrollReveal>
          </div>
        </Section>

        {/* ══════════ SHARE YOUR TASTE — Instagram story ══════════ */}
        <Section className="overflow-x-clip">
          <StoryShowcase />
        </Section>

        {/* ══════════ FAQ ══════════ */}
        <Section id="faq">
          <SectionHead eyebrow="FAQ" title="Quick questions." />
          <ScrollReveal className="reveal-wow max-w-2xl mx-auto" delay={100}>
            <Faq />
          </ScrollReveal>
        </Section>

        {/* ══════════ FINAL CTA ══════════ */}
        <Section className="text-center pb-16">
          <ScrollReveal className="reveal-zoom relative rounded-3xl border-2 border-white/10 bg-white/[0.04] backdrop-blur-xl px-6 py-12 sm:px-10 sm:py-14 overflow-hidden shadow-2xl shadow-black/30">
            <span aria-hidden className="absolute inset-x-0 top-0 h-40 pointer-events-none"
              style={{ background: 'linear-gradient(180deg, rgba(59,130,246,0.16), transparent)' }} />
            <Sparkles className="relative w-8 h-8 text-blue-400 mx-auto mb-5" />
            <h2 className="relative font-black text-white tracking-tight leading-[1.1] mb-4 text-balance" style={{ fontSize: 'clamp(2rem, 4.8vw, 3rem)' }}>
              Your friends already know<br />
              <span className="text-brand">your next favorite thing.</span>
            </h2>
            <p className="relative text-slate-300 mb-8 max-w-lg mx-auto text-base sm:text-lg leading-relaxed">
              Give them one link to send it to. The rest collects itself.
            </p>
            <Link href="/auth/register"
              className="relative inline-flex items-center gap-2 px-9 py-4 rounded-2xl text-white text-lg font-bold bg-brand transition-all hover:-translate-y-0.5 shadow-[0_14px_40px_rgba(59,130,246,0.4)] hover:shadow-[0_18px_50px_rgba(59,130,246,0.55)]">
              Create your account <ArrowRight className="w-4 h-4" />
            </Link>
          </ScrollReveal>
        </Section>

        {/* ── Footer ── */}
        <footer className="border-t border-white/10 px-4 py-9">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-sm font-black bg-brand">R</span>
              <span className="text-base font-bold text-white">Recommendly</span>
            </div>
            <p className="text-xs text-slate-500 text-center">
              © 2026 Recommendly · This product uses the TMDB API but is not endorsed or certified by TMDB.
            </p>
            <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
              <a href="mailto:hello@rcmndly.com" className="text-[13px] font-medium text-slate-400 hover:text-white transition-colors">Contact</a>
              <Link href="/privacy"       className="text-[13px] font-medium text-slate-400 hover:text-white transition-colors">Privacy</Link>
              <Link href="/terms"         className="text-[13px] font-medium text-slate-400 hover:text-white transition-colors">Terms</Link>
              <Link href="/auth/login"    className="text-[13px] font-medium text-slate-400 hover:text-white transition-colors">Sign in</Link>
              <Link href="/auth/register" className="text-[13px] font-medium text-slate-400 hover:text-white transition-colors">Register</Link>
            </div>
          </div>
        </footer>

      </main>
    </div>
  )
}

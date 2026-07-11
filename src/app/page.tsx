import Link from 'next/link'
import {
  ArrowRight, MessagesSquare, Heart, Tv, Users, Link2, Inbox,
  Trophy, PlayCircle, BookMarked,
} from 'lucide-react'
import { CATEGORY_META } from '@/lib/categories'
import UsernameChecker from '@/components/landing/UsernameChecker'
import LandingNavbar from '@/components/landing/LandingNavbar'
import ScrollReveal from '@/components/landing/ScrollReveal'
import MarqueeRecs from '@/components/landing/MarqueeRecs'
import LiveDemo from '@/components/landing/LiveDemo'
import RotatingWord from '@/components/landing/RotatingWord'
import Faq from '@/components/landing/Faq'
import MouseGlow from '@/components/landing/MouseGlow'
import StoryShowcase from '@/components/landing/StoryShowcase'
import HeroShelf from '@/components/landing/HeroShelf'
import { NetflixLogo, MaxLogo, AppleTvLogo, YoutubeLogo, SpotifyLogo, SteamLogo } from '@/components/landing/BrandLogos'
import type { Category } from '@/types'

const CATS: Category[] = ['movies', 'series', 'books', 'music', 'games', 'podcasts', 'places']

const PLATFORMS = [
  { name: 'Netflix', Logo: NetflixLogo },
  { name: 'Max', Logo: MaxLogo },
  { name: 'Apple TV', Logo: AppleTvLogo },
  { name: 'YouTube', Logo: YoutubeLogo },
  { name: 'Spotify', Logo: SpotifyLogo },
  { name: 'Steam', Logo: SteamLogo },
]

const STEPS = [
  { n: '1', Icon: Link2, title: 'Create a list',    desc: 'Each list gets its own short link.',             accent: '#60a5fa' },
  { n: '2', Icon: Users, title: 'Share it',         desc: 'Bio, group chat, anywhere. No account needed.',  accent: '#818cf8' },
  { n: '3', Icon: Inbox, title: 'Watch it fill up', desc: 'Posters, notes, where to stream — saved forever.', accent: '#a78bfa' },
]

// Every section shares the same container + rhythm — symmetric by design.
function Section({ id, children, className = '' }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`max-w-5xl mx-auto px-4 py-10 sm:py-12 scroll-mt-24 ${className}`}>
      {children}
    </section>
  )
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: React.ReactNode; sub?: string }) {
  return (
    <ScrollReveal className="reveal-wow text-center mb-7">
      <p className="text-xs font-bold uppercase tracking-widest text-blue-400 mb-2">{eyebrow}</p>
      <h2 className="font-black text-white tracking-tight" style={{ fontSize: 'clamp(1.9rem, 4.5vw, 2.75rem)' }}>
        {title}
      </h2>
      {sub && <p className="text-slate-400 max-w-md mx-auto mt-2.5 text-sm sm:text-base">{sub}</p>}
    </ScrollReveal>
  )
}

// Shared bento cell shell — one look everywhere
function Cell({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`h-full p-4 sm:p-5 rounded-2xl border border-white/8 bg-white/[0.03] backdrop-blur-xl ${className}`}>
      {children}
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="relative min-h-screen text-slate-100 overflow-x-hidden">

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
      <LandingNavbar />

      <main className="relative z-10">

        {/* ══════════ HERO — split: pitch left, product right ══════════ */}
        <Section className="pt-10 lg:pt-14 pb-8">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-10 items-center">

            {/* Left — the pitch */}
            <div className="text-center lg:text-left">
              <h1 className="animate-fade-in-up font-black tracking-tighter leading-[0.97] mb-4"
                style={{ animationDelay: '0.1s', fontSize: 'clamp(2.4rem, 5.5vw, 3.6rem)' }}>
                <span className="text-white">One link for everything you&rsquo;re told to</span>{' '}
                <RotatingWord words={['watch.', 'play.', 'read.', 'visit.', 'hear.']} />
              </h1>

              <p className="animate-fade-in-up text-slate-300 text-base sm:text-lg leading-relaxed mb-6 max-w-md mx-auto lg:mx-0"
                style={{ animationDelay: '0.2s' }}>
                Friends drop recommendations straight into your inbox.{' '}
                <span className="text-white font-semibold">They don&rsquo;t need an account.</span>
              </p>

              <div className="animate-fade-in-up max-w-md mx-auto lg:mx-0" style={{ animationDelay: '0.3s' }}>
                <UsernameChecker />
              </div>

            </div>

            {/* Right — the product itself */}
            <div className="animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
              <HeroShelf />
            </div>
          </div>
        </Section>

        {/* ── Marquee — full-bleed by design (the one intentional exception) ── */}
        <MarqueeRecs />

        {/* ══════════ HOW IT WORKS + LIVE DEMO ══════════ */}
        <Section id="how-it-works">
          <SectionHead
            eyebrow="How it works"
            title={<>Three steps for you. <span className="text-brand">Twenty seconds for friends.</span></>}
          />

          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-3 mb-8">
            <div aria-hidden className="hidden md:block absolute top-1/2 left-[15%] right-[15%] h-px pointer-events-none"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(96,165,250,0.25), rgba(129,140,248,0.25), rgba(167,139,250,0.25), transparent)' }} />
            {STEPS.map((st, i) => (
              <ScrollReveal key={st.n} className="reveal-wow" delay={i * 130}>
                <div className="relative h-full p-4 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl overflow-hidden">
                  <span aria-hidden className="absolute -top-3 -right-1 text-7xl font-black text-white/[0.045] select-none leading-none">
                    {st.n}
                  </span>
                  <span className="w-9 h-9 rounded-xl flex items-center justify-center text-white mb-2.5"
                    style={{ background: `linear-gradient(135deg, ${st.accent}, ${st.accent}88)` }}>
                    <st.Icon className="w-4 h-4" />
                  </span>
                  <h3 className="text-base font-black text-white mb-0.5">{st.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{st.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <div id="demo" className="scroll-mt-24">
            <ScrollReveal className="reveal-wow" delay={150}>
              <LiveDemo />
            </ScrollReveal>
          </div>
        </Section>

        {/* ══════════ WHY — one bento, all the reasons ══════════ */}
        <Section>
          <SectionHead
            eyebrow="Why Recommendly"
            title={<>Everything a group chat loses, <span className="text-brand">kept.</span></>}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

            {/* 1 — chats forget (wide) */}
            <ScrollReveal className="reveal-wow md:col-span-2">
              <Cell>
                <div className="flex items-center gap-2 mb-3">
                  <MessagesSquare className="w-4 h-4 text-slate-500" />
                  <h3 className="text-sm font-black text-white">Group chats forget</h3>
                </div>
                <div className="flex flex-col gap-2 max-w-md">
                  <div className="max-w-[80%] rounded-2xl rounded-bl-md bg-white/6 px-3.5 py-2 text-[13px] text-slate-300">
                    ok you HAVE to watch Severance
                  </div>
                  <div className="max-w-[80%] self-end rounded-2xl rounded-br-md px-3.5 py-2 text-[13px] text-white bg-brand">
                    on it!!
                  </div>
                  <p className="text-center text-[10px] text-slate-600 py-0.5">&mdash; three weeks later &mdash;</p>
                  <div className="max-w-[80%] self-end rounded-2xl rounded-br-md px-3.5 py-2 text-[13px] text-white/70 bg-brand opacity-60">
                    what was that show called again?
                  </div>
                </div>
              </Cell>
            </ScrollReveal>

            {/* 2 — your inbox doesn't */}
            <ScrollReveal className="reveal-wow" delay={100}>
              <Cell className="frost-strong border-white/12">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-4 h-4 rounded flex items-center justify-center text-white text-[8px] font-black bg-brand">R</span>
                  <h3 className="text-sm font-black text-white">Your inbox doesn&rsquo;t</h3>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-11 h-16 rounded-lg flex items-center justify-center flex-shrink-0 border border-purple-500/30"
                    style={{ background: 'linear-gradient(150deg, rgba(167,139,250,0.3), rgba(167,139,250,0.05))' }}>
                    <Tv className="w-4 h-4 text-purple-300" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-purple-300">Series</span>
                    <p className="text-sm font-bold text-white leading-tight">Severance</p>
                    <div className="flex gap-px mt-1.5">
                      {[1, 2, 3, 4].map(h => <Heart key={h} className="w-2.5 h-2.5" style={{ color: '#fb7185', fill: '#fb7185' }} />)}
                      <Heart className="w-2.5 h-2.5" style={{ color: 'rgba(255,255,255,0.15)' }} />
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 italic border-t border-white/6 pt-2 mt-3">
                  &ldquo;best thing this year, trust me&rdquo; — Jake
                </p>
                <p className="text-[10px] text-green-400/80 font-semibold mt-1.5">Saved · still right here</p>
              </Cell>
            </ScrollReveal>

            {/* 3 — seven shelves */}
            <ScrollReveal className="reveal-wow" delay={100}>
              <Cell>
                <h3 className="text-sm font-black text-white mb-1">Seven shelves</h3>
                <p className="text-xs text-slate-500 mb-3">One link covers all of it.</p>
                <div className="flex flex-wrap gap-1.5">
                  {CATS.map(key => {
                    const m = CATEGORY_META[key]
                    return (
                      <span key={key} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-bold border"
                        style={{ color: m.accent, background: `${m.accent}12`, borderColor: `${m.accent}30` }}>
                        <m.Icon className="w-3 h-3" /> {m.label}
                      </span>
                    )
                  })}
                </div>
              </Cell>
            </ScrollReveal>

            {/* 4 — where to stream */}
            <ScrollReveal className="reveal-wow" delay={200}>
              <Cell>
                <div className="flex items-center gap-2 mb-1">
                  <PlayCircle className="w-4 h-4 text-blue-400" />
                  <h3 className="text-sm font-black text-white">Where to watch, instantly</h3>
                </div>
                <p className="text-xs text-slate-500 mb-3">Every rec shows where it streams in your country.</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  {PLATFORMS.map(({ name, Logo }) => (
                    <span key={name} title={name}
                      className="w-9 h-9 rounded-lg border border-white/10 bg-white/[0.04] flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/[0.08] transition-colors">
                      <Logo className="w-[18px] h-[18px]" />
                    </span>
                  ))}
                </div>
              </Cell>
            </ScrollReveal>

            {/* 5 — library & badges */}
            <ScrollReveal className="reveal-wow" delay={300}>
              <Cell>
                <div className="flex items-center gap-2 mb-1">
                  <BookMarked className="w-4 h-4 text-green-400" />
                  <h3 className="text-sm font-black text-white">Rate it, keep it</h3>
                </div>
                <p className="text-xs text-slate-500 mb-3">Watched it? Five hearts, into your library. Over 100 badges to earn along the way.</p>
                <div className="flex items-center gap-2">
                  <span className="flex gap-px">
                    {[1, 2, 3, 4, 5].map(h => <Heart key={h} className="w-3.5 h-3.5" style={{ color: '#fb7185', fill: '#fb7185' }} />)}
                  </span>
                  <Trophy className="w-4 h-4 text-amber-400 ml-1" />
                  <span className="text-[10px] font-bold text-slate-500">37/108</span>
                </div>
              </Cell>
            </ScrollReveal>
          </div>
        </Section>

        {/* ══════════ INSTAGRAM STORY SHOWCASE ══════════ */}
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
        <Section id="claim" className="text-center pb-14">
          <ScrollReveal className="reveal-zoom">
            <h2 className="font-black text-white tracking-tight mb-2.5" style={{ fontSize: 'clamp(1.9rem, 4.5vw, 2.75rem)' }}>
              Your next favorite thing<br />
              <span className="text-brand">is one link away.</span>
            </h2>
            <p className="text-slate-400 mb-6 max-w-md mx-auto text-sm sm:text-base">
              The best recommendations come from people who know you — not an algorithm.
            </p>
            <div className="w-full max-w-md mx-auto">
              <UsernameChecker />
            </div>
            <p className="mt-4">
              <Link href="/auth/register" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors">
                Or create your account directly <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </p>
          </ScrollReveal>
        </Section>

        {/* ── Footer ── */}
        <footer className="border-t border-white/6 px-4 py-7">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-md flex items-center justify-center text-white text-xs font-black bg-brand">R</span>
              <span className="text-sm font-bold text-white">Recommendly</span>
            </div>
            <p className="text-xs text-slate-700 text-center">
              © 2026 Recommendly · This product uses the TMDB API but is not endorsed or certified by TMDB.
            </p>
            <div className="flex gap-5">
              <Link href="/privacy"       className="text-xs text-slate-600 hover:text-slate-300 transition-colors">Privacy</Link>
              <Link href="/terms"         className="text-xs text-slate-600 hover:text-slate-300 transition-colors">Terms</Link>
              <Link href="/auth/login"    className="text-xs text-slate-600 hover:text-slate-300 transition-colors">Sign in</Link>
              <Link href="/auth/register" className="text-xs text-slate-600 hover:text-slate-300 transition-colors">Register</Link>
            </div>
          </div>
        </footer>

      </main>
    </div>
  )
}

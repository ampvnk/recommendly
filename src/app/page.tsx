import Link from 'next/link'
import {
  ArrowRight, Link2, Send, BellRing, Heart, Trophy, BookMarked, Sparkles,
} from 'lucide-react'
import { CATEGORY_META } from '@/lib/categories'
import UsernameChecker from '@/components/landing/UsernameChecker'
import LandingNavbar from '@/components/landing/LandingNavbar'
import ScrollReveal from '@/components/landing/ScrollReveal'
import LiveDemo from '@/components/landing/LiveDemo'
import RotatingWord from '@/components/landing/RotatingWord'
import Faq from '@/components/landing/Faq'
import MouseGlow from '@/components/landing/MouseGlow'
import StoryShowcase from '@/components/landing/StoryShowcase'
import type { Category } from '@/types'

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

        {/* ══════════ HERO — the best algorithm is your friends ══════════ */}
        <Section id="claim" className="pt-12 lg:pt-16 pb-8 text-center">
          <h1 className="animate-fade-in-up font-black tracking-tighter leading-[1.02] mb-5 max-w-3xl mx-auto text-white"
            style={{ fontSize: 'clamp(3rem, 8.5vw, 5.5rem)' }}>
            &ldquo;You have to<br />
            <RotatingWord words={['watch this.', 'read this.', 'play this.', 'hear this.', 'go there.']} />&rdquo;
          </h1>

          <p className="animate-fade-in-up text-slate-300 text-base sm:text-lg max-w-lg mx-auto leading-relaxed mb-7"
            style={{ animationDelay: '0.2s' }}>
            Recommendly turns those moments into your personal inbox — movies, books, games,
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
            sub="No app, no sign-up for them — search, note, send. Watch it land:"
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { Icon: Link2,    title: 'Claim your link',   desc: 'Pick a username, make lists for what you collect — movie tips, café tips, anything.', accent: '#60a5fa' },
              { Icon: Send,     title: 'Drop it anywhere',  desc: 'Group chat, Instagram bio, a reply to “any suggestions?”. Friends open it and send recs in seconds.', accent: '#818cf8' },
              { Icon: BellRing, title: 'Never lose a tip',  desc: 'Every rec arrives with a poster, a personal note and where to stream it. Rate it when you’re done.', accent: '#a78bfa' },
            ].map((st, i) => (
              <ScrollReveal key={st.title} className="reveal-wow" delay={i * 130}>
                <Cell>
                  <span className="w-9 h-9 rounded-xl flex items-center justify-center text-white mb-3"
                    style={{ background: `linear-gradient(135deg, ${st.accent}, ${st.accent}88)` }}>
                    <st.Icon className="w-4 h-4" />
                  </span>
                  <h3 className="text-base font-black text-white mb-1">{st.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{st.desc}</p>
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
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {CATS.map((key, i) => {
              const m = CATEGORY_META[key]
              return (
                <ScrollReveal key={key} className="reveal-wow" delay={i * 80}>
                  <Cell className="text-center group hover:-translate-y-1 transition-transform">
                    <span className="w-11 h-11 mx-auto rounded-2xl flex items-center justify-center border mb-3 transition-transform group-hover:scale-110"
                      style={{ background: `${m.accent}14`, borderColor: `${m.accent}35` }}>
                      <m.Icon className="w-5 h-5" style={{ color: m.accent }} />
                    </span>
                    <h3 className="text-sm font-black text-white mb-0.5">{m.label}</h3>
                    <p className="text-xs text-slate-500">{CATEGORY_TAGLINES[key]}</p>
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
            sub="Recommendly isn’t just an inbox — it remembers what you loved."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <ScrollReveal className="reveal-wow">
              <Cell>
                <div className="flex items-center gap-2 mb-1">
                  <Heart className="w-4 h-4" style={{ color: '#fb7185', fill: '#fb7185' }} />
                  <h3 className="text-sm font-black text-white">Rate with hearts</h3>
                </div>
                <p className="text-xs text-slate-500 mb-3">Five hearts for the ones that deserve it. Your friends see what landed.</p>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map(h => <Heart key={h} className="w-4 h-4" style={{ color: '#fb7185', fill: '#fb7185' }} />)}
                </div>
              </Cell>
            </ScrollReveal>
            <ScrollReveal className="reveal-wow" delay={120}>
              <Cell>
                <div className="flex items-center gap-2 mb-1">
                  <BookMarked className="w-4 h-4 text-green-400" />
                  <h3 className="text-sm font-black text-white">Build your library</h3>
                </div>
                <p className="text-xs text-slate-500 mb-3">Everything you’ve watched, read, played and visited — one place, forever findable.</p>
                <p className="text-[11px] font-semibold text-slate-400">“What was that show from last summer?” — solved.</p>
              </Cell>
            </ScrollReveal>
            <ScrollReveal className="reveal-wow" delay={240}>
              <Cell>
                <div className="flex items-center gap-2 mb-1">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-black text-white">Earn badges</h3>
                </div>
                <p className="text-xs text-slate-500 mb-3">Over 100 to unlock — for collecting, finishing, rating and the odd 2 a.m. recommendation.</p>
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span className="text-[10px] font-bold text-slate-500">37/108 earned</span>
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
        <Section className="text-center pb-14">
          <ScrollReveal className="reveal-zoom">
            <Sparkles className="w-6 h-6 text-blue-400 mx-auto mb-4" />
            <h2 className="font-black text-white tracking-tight mb-2.5" style={{ fontSize: 'clamp(1.9rem, 4.5vw, 2.75rem)' }}>
              Your friends already know<br />
              <span className="text-brand">your next favorite thing.</span>
            </h2>
            <p className="text-slate-400 mb-7 max-w-md mx-auto text-sm sm:text-base">
              Give them one link to send it to. The rest collects itself.
            </p>
            <Link href="/auth/register"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-white font-bold bg-brand transition-all hover:-translate-y-0.5 shadow-[0_14px_40px_rgba(59,130,246,0.4)]">
              Create your account <ArrowRight className="w-4 h-4" />
            </Link>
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
              <a href="mailto:hello@rcmndly.com" className="text-xs text-slate-600 hover:text-slate-300 transition-colors">Contact</a>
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

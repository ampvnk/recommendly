'use client'
import { useState, useEffect, useRef } from 'react'
import { Search, Check, ArrowRight, RotateCcw } from 'lucide-react'
import Logo from '@/components/ui/Logo'
import { scoreColor, formatScore } from '@/components/ui/ScoreRating'

/**
 * 15-second promo reel (9:16) — built for a track with drops at 0s and ~7s.
 *   • 0:00  DROP 1 → hook slams in
 *   • 0:07  DROP 2 → the recommendation lands in your inbox
 *   • 0:13  outro → CTA
 * Screen-record the 9:16 stage for an Instagram/TikTok reel.
 */

const DURATION = 15000

type Scene = 'hook' | 'logo' | 'share' | 'type' | 'inbox' | 'fill' | 'cta'
function sceneAt(t: number): Scene {
  if (t < 2800) return 'hook'
  if (t < 4300) return 'logo'
  if (t < 5600) return 'share'
  if (t < 7000) return 'type'
  if (t < 9500) return 'inbox'   // ← DROP 2 lands here (~7s)
  if (t < 12500) return 'fill'
  return 'cta'
}

const TYPED = 'Oppenheimer'

const CHAT = [
  { side: 'l', text: 'You HAVE to watch this 🎬', d: 0 },
  { side: 'r', text: 'and read this 📚', d: 350 },
  { side: 'l', text: 'this album too 🎵', d: 700 },
]

const INBOX_FILL = [
  { emoji: '🎬', title: 'Oppenheimer', from: 'Mark', c: '#3B82F6' },
  { emoji: '📚', title: 'Atomic Habits', from: 'Lucy', c: '#F97316' },
  { emoji: '🎵', title: 'Currents', from: 'Tom', c: '#22C55E' },
  { emoji: '📺', title: 'Severance', from: 'Anna', c: '#A78BFA' },
]

export default function PromoShort() {
  const [t, setT] = useState(0)
  const start = useRef(0)
  const raf = useRef(0)
  const [loop, setLoop] = useState(0)

  useEffect(() => {
    start.current = performance.now()
    const tick = (now: number) => {
      setT((now - start.current) % DURATION)
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [loop])

  const scene = sceneAt(t)
  const typeT = Math.max(0, t - 5600)
  const typed = TYPED.slice(0, Math.min(TYPED.length, Math.floor(typeT / 70)))
  const selected = t >= 6500

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-black p-4">
      <div className="relative overflow-hidden rounded-[2rem] shadow-2xl"
        style={{ width: 'min(92vw, 420px)', aspectRatio: '9 / 16', background: '#04071a' }}>

        {/* Background blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-[15%] -left-[15%] w-[70%] h-[40%] rounded-full blur-[70px]"
            style={{ background: 'rgba(37,99,235,0.35)' }} />
          <div className="absolute bottom-[-10%] right-[-15%] w-[70%] h-[45%] rounded-full blur-[80px]"
            style={{ background: 'rgba(124,58,237,0.3)' }} />
        </div>

        {/* Persistent brand mark */}
        {scene !== 'hook' && scene !== 'logo' && (
          <div className="absolute top-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5"
            style={{ animation: 'fadeIn 0.4s ease' }}>
            <Logo size={20} />
            <span className="text-xs font-bold text-ink">Recommendly</span>
          </div>
        )}

        {/* ── HOOK (DROP 1 @ 0s) ── */}
        <Stage show={scene === 'hook'}>
          <div className="w-full h-full flex flex-col justify-center gap-2.5 px-6">
            {CHAT.map((m, i) => {
              const appear = t > m.d
              const scatter = t > 1900
              return (
                <div key={i}
                  className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-[13px] leading-snug transition-all duration-400 ${m.side === 'l' ? 'self-start bg-sunken text-ink rounded-bl-sm' : 'self-end text-ink rounded-br-sm'}`}
                  style={{
                    background: m.side === 'r' ? 'linear-gradient(120deg, #2563eb, #7c3aed)' : undefined,
                    opacity: appear ? (scatter ? 0.12 : 1) : 0,
                    transform: appear ? (scatter ? `translateY(${(i - 1) * 34}px) rotate(${(i - 1) * 7}deg) scale(0.9)` : 'scale(1)') : 'scale(0.6)',
                  }}>
                  {m.text}
                </div>
              )
            })}
          </div>
          <div className="absolute bottom-24 left-0 right-0 text-center px-6 transition-opacity duration-500"
            style={{ opacity: t > 2000 ? 1 : 0 }}>
            <p className="text-ink text-2xl font-black leading-tight">…and you forgot</p>
            <p className="text-ink-2 text-lg">every single one.</p>
          </div>
        </Stage>

        {/* ── LOGO ── */}
        <Stage show={scene === 'logo'}>
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 px-8 text-center">
            <div className="flex items-center gap-3" style={{ animation: 'pop 0.5s cubic-bezier(0.22,1,0.36,1)' }}>
              <Logo size={48} />
              <span className="text-3xl font-black text-ink tracking-tight">Recommendly</span>
            </div>
            <p className="text-base font-bold text-brand">
              One link. Every rec. Saved.
            </p>
          </div>
        </Stage>

        {/* ── SHARE ── */}
        <Stage show={scene === 'share'}>
          <div className="w-full h-full flex flex-col items-center justify-center gap-4 px-8 text-center">
            <p className="text-ink-2 text-sm">Share your link</p>
            <div className="frost-strong rounded-2xl px-5 py-4 flex items-center gap-3" style={{ animation: 'pop 0.4s ease' }}>
              <Logo size={36} />
              <span className="text-ink font-bold text-sm">rcmndly.com/u/tom</span>
            </div>
            <p className="text-ink-2 text-xs max-w-[200px]">Friends recommend. No account needed.</p>
          </div>
        </Stage>

        {/* ── TYPE ── */}
        <Stage show={scene === 'type'}>
          <div className="w-full h-full flex flex-col justify-center px-6 gap-3">
            <p className="text-center text-ink-2 text-xs mb-1">They pick something for you</p>
            <div className="frost-strong rounded-2xl p-4 flex flex-col gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-3" />
                <div className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-sunken border border-line text-sm text-ink min-h-[40px] flex items-center">
                  {selected ? <span className="text-ink-3 text-xs">Search…</span> : <>{typed}<span className="w-0.5 h-4 bg-blue-400 inline-block ml-px animate-pulse" /></>}
                </div>
              </div>
              {selected && (
                <div className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: 'rgba(59,130,246,0.4)', background: 'rgba(59,130,246,0.08)', animation: 'pop 0.3s ease' }}>
                  <span className="text-2xl">🎬</span>
                  <div className="flex-1 min-w-0 text-left">
                    <p className="text-sm font-bold text-ink">Oppenheimer</p>
                    <p className="text-[11px] text-ink-2">2023 · Christopher Nolan</p>
                  </div>
                  <Check className="w-4 h-4 text-blue-400" />
                </div>
              )}
              {selected && (
                <div className="w-full py-2.5 rounded-xl text-center text-sm font-bold text-white bg-brand">
                  Send recommendation →
                </div>
              )}
            </div>
          </div>
        </Stage>

        {/* ── INBOX (DROP 2 @ ~7s) ── */}
        <Stage show={scene === 'inbox'}>
          <div className="w-full h-full flex flex-col justify-center px-6 gap-4">
            <p className="text-center text-ink text-xl font-black" style={{ animation: 'pop 0.4s ease' }}>Boom, in your inbox 💌</p>
            <div className="rounded-2xl bg-black/40 border p-4 flex flex-col gap-3" style={{ borderColor: 'rgba(59,130,246,0.3)', animation: 'pop 0.5s cubic-bezier(0.22,1,0.36,1)' }}>
              <div className="flex gap-3 items-center">
                <div className="w-12 h-16 rounded-lg bg-blue-900/50 border border-blue-500/20 flex items-center justify-center text-2xl">🎬</div>
                <div className="flex-1 text-left">
                  <p className="font-bold text-ink text-sm">Oppenheimer</p>
                  <p className="text-ink-2 text-xs">Christopher Nolan · 2023</p>
                  <div className="flex gap-0.5 mt-1.5">
                    <span className="inline-flex items-center justify-center h-7 px-2 rounded-ui border text-[12px] font-black tabular-nums"
                      style={{
                        background: `color-mix(in srgb, ${scoreColor(9.2)} 14%, transparent)`,
                        borderColor: `color-mix(in srgb, ${scoreColor(9.2)} 40%, transparent)`,
                        color: scoreColor(9.2),
                      }}>{formatScore(9.2)}</span>
                  </div>
                </div>
              </div>
              <p className="text-ink-2 text-xs italic bg-sunken rounded-lg px-3 py-2 text-left">&ldquo;Watch it in IMAX!&rdquo;</p>
              <div className="flex items-center justify-between border-t border-line pt-2">
                <span className="text-[11px] text-ink-3">from <span className="text-blue-400">Mark</span></span>
                <div className="flex gap-1">
                  {['#E50914', '#1CE783', '#00A8E1'].map((c, i) => <span key={i} className="w-4 h-4 rounded" style={{ background: c }} />)}
                </div>
              </div>
            </div>
          </div>
        </Stage>

        {/* ── FILL ── */}
        <Stage show={scene === 'fill'}>
          <div className="w-full h-full flex flex-col justify-center px-6 gap-2.5">
            <p className="text-center text-ink text-base font-black mb-1">Everything in one place.</p>
            {INBOX_FILL.map((r, i) => (
              <div key={i} className="rounded-xl bg-black/40 border border-line px-3 py-2.5 flex items-center gap-3 text-left"
                style={{ opacity: t > 9600 + i * 500 ? 1 : 0, transform: t > 9600 + i * 500 ? 'none' : 'translateX(30px)', transition: 'all 0.35s cubic-bezier(0.22,1,0.36,1)' }}>
                <span className="text-xl">{r.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{r.title}</p>
                  <p className="text-[10px] text-ink-3">from <span style={{ color: r.c }}>{r.from}</span></p>
                </div>
                <span className="inline-flex items-center justify-center h-5 px-1.5 rounded-ui border text-[10px] font-black tabular-nums"
                      style={{
                        background: `color-mix(in srgb, ${scoreColor(6.1)} 14%, transparent)`,
                        borderColor: `color-mix(in srgb, ${scoreColor(6.1)} 40%, transparent)`,
                        color: scoreColor(6.1),
                      }}>{formatScore(6.1)}</span>
              </div>
            ))}
          </div>
        </Stage>

        {/* ── CTA ── */}
        <Stage show={scene === 'cta'}>
          <div className="w-full h-full flex flex-col items-center justify-center gap-4 px-8 text-center">
            <div className="flex items-center gap-2.5" style={{ animation: 'pop 0.4s ease' }}>
              <Logo size={40} />
              <span className="text-2xl font-black text-ink">Recommendly</span>
            </div>
            <p className="text-ink text-lg font-black leading-tight">
              Your next favorite thing<br />
              <span className="text-brand">is one link away.</span>
            </p>
            <div className="flex items-center gap-2 px-6 py-3 rounded-2xl text-white font-bold text-sm shadow-2xl bg-brand">
              rcmndly.com <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </Stage>

        {/* Progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-sunken">
          <div className="h-full" style={{ width: `${(t / DURATION) * 100}%`, background: 'linear-gradient(90deg, #2563eb, #7c3aed)' }} />
        </div>
      </div>

      <button onClick={() => setLoop(l => l + 1)}
        className="fixed bottom-4 left-4 flex items-center gap-2 px-3 py-2 rounded-full bg-sunken text-ink text-xs hover:bg-line transition-all">
        <RotateCcw className="w-3.5 h-3.5" /> Replay
      </button>

      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes pop { 0% { opacity: 0; transform: scale(0.8) } 60% { transform: scale(1.04) } 100% { opacity: 1; transform: scale(1) } }
      `}</style>
    </div>
  )
}

function Stage({ show, children }: { show: boolean; children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 transition-opacity duration-400" style={{ opacity: show ? 1 : 0, pointerEvents: show ? 'auto' : 'none' }}>
      {children}
    </div>
  )
}

'use client'
import { useEffect, useRef, useState } from 'react'
import { Heart } from 'lucide-react'
import { CATEGORY_META } from '@/lib/categories'
import type { Category } from '@/types'

// Floating category icons — position (%), parallax depth and float timing.
const ORBS: { cat: Category; x: number; y: number; depth: number; dur: number; delay: number }[] = [
  { cat: 'movies',   x: 14, y: 22, depth: 26, dur: 4.6, delay: 0.0 },
  { cat: 'series',   x: 82, y: 18, depth: 40, dur: 5.4, delay: 0.7 },
  { cat: 'books',    x: 8,  y: 64, depth: 34, dur: 5.0, delay: 1.2 },
  { cat: 'music',    x: 88, y: 58, depth: 22, dur: 4.2, delay: 0.4 },
  { cat: 'games',    x: 22, y: 84, depth: 44, dur: 5.8, delay: 1.6 },
  { cat: 'podcasts', x: 72, y: 84, depth: 30, dur: 4.8, delay: 0.9 },
  { cat: 'places',   x: 50, y: 10, depth: 36, dur: 5.2, delay: 1.4 },
]

interface Burst { id: number; x: number; y: number }

export default function ComingSoonScene() {
  const sceneRef = useRef<HTMLDivElement>(null)
  const [bursts, setBursts] = useState<Burst[]>([])
  const nextId = useRef(0)

  // Pointer parallax — writes CSS vars directly, no re-renders.
  useEffect(() => {
    const el = sceneRef.current
    if (!el) return
    if (!window.matchMedia('(hover: hover)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    function onMove(e: PointerEvent) {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2   // -1 … 1
        const ny = (e.clientY / window.innerHeight - 0.5) * 2
        el!.style.setProperty('--mx', nx.toFixed(3))
        el!.style.setProperty('--my', ny.toFixed(3))
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf) }
  }, [])

  // Click / tap anywhere → a heart floats up from the cursor.
  function pop(e: React.PointerEvent) {
    const id = nextId.current++
    setBursts(b => [...b.slice(-14), { id, x: e.clientX, y: e.clientY }])
    setTimeout(() => setBursts(b => b.filter(h => h.id !== id)), 1300)
  }

  return (
    <div
      ref={sceneRef}
      onPointerDown={pop}
      className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center text-center px-4 cursor-default select-none"
      style={{ ['--mx' as string]: '0', ['--my' as string]: '0' }}
    >
      <style>{`
        @keyframes cs-gradient { 0% { background-position: 0% 50% } 50% { background-position: 100% 50% } 100% { background-position: 0% 50% } }
        @keyframes cs-heart { 0% { transform: translate(-50%,-50%) scale(0.4); opacity: 0 } 15% { opacity: 1 } 100% { transform: translate(-50%, calc(-50% - 110px)) scale(1.15) rotate(-8deg); opacity: 0 } }
        @keyframes cs-ring { 0% { transform: scale(0.9); opacity: 0.5 } 100% { transform: scale(1.6); opacity: 0 } }
      `}</style>

      {/* Background blobs */}
      <div aria-hidden className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] rounded-full blur-[160px]" style={{ background: 'rgba(37,99,235,0.25)' }} />
        <div className="absolute bottom-[-20%] right-[-10%] w-[55%] h-[55%] rounded-full blur-[170px]" style={{ background: 'rgba(124,58,237,0.18)' }} />
      </div>

      {/* Floating category orbs with pointer parallax */}
      {ORBS.map(o => {
        const m = CATEGORY_META[o.cat]
        return (
          <div key={o.cat} aria-hidden className="absolute z-[1] pointer-events-none hidden sm:block"
            style={{
              left: `${o.x}%`, top: `${o.y}%`,
              transform: `translate(calc(var(--mx) * ${o.depth}px), calc(var(--my) * ${o.depth}px))`,
              transition: 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
            }}>
            <div className="animate-float w-11 h-11 rounded-2xl border flex items-center justify-center backdrop-blur-sm shadow-lg shadow-black/30"
              style={{
                background: `${m.accent}14`, borderColor: `${m.accent}38`,
                animationDuration: `${o.dur}s`, animationDelay: `${o.delay}s`,
              }}>
              <m.Icon className="w-5 h-5" style={{ color: m.accent, opacity: 0.9 }} />
            </div>
          </div>
        )
      })}

      {/* Heart bursts on click */}
      {bursts.map(h => (
        <Heart key={h.id} aria-hidden
          className="fixed z-30 w-6 h-6 pointer-events-none"
          style={{ left: h.x, top: h.y, color: '#fb7185', fill: '#fb7185', animation: 'cs-heart 1.25s ease-out forwards' }} />
      ))}

      {/* ── Center stage ── */}
      <main className="relative z-10 flex flex-col items-center">
        {/* Logo with pulse ring */}
        <div className="relative mb-6 animate-float" style={{ animationDuration: '5s' }}>
          <span aria-hidden className="absolute inset-0 rounded-3xl bg-brand" style={{ animation: 'cs-ring 2.6s ease-out infinite' }} />
          <span className="relative w-20 h-20 rounded-3xl flex items-center justify-center text-white text-4xl font-black shadow-[0_20px_60px_rgba(59,130,246,0.45)] bg-brand">
            R
          </span>
        </div>

        <p className="text-sm font-bold tracking-[0.3em] uppercase text-slate-400 mb-4">Recommendly</p>

        <h1 className="font-black tracking-tighter leading-none mb-3"
          style={{
            fontSize: 'clamp(3rem, 10vw, 6.5rem)',
            background: 'linear-gradient(120deg, #60a5fa, #a78bfa, #ec4899, #60a5fa)',
            backgroundSize: '300% 300%',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            animation: 'cs-gradient 6s ease infinite',
          }}>
          Coming soon
        </h1>

        <p className="text-2xl font-black text-white/20 tracking-[0.5em] mb-8">2026</p>

        <p className="text-slate-400 max-w-sm leading-relaxed">
          One link for everything you&rsquo;re told to{' '}
          <span className="text-slate-200 font-semibold">watch, play, read, visit &amp; hear</span>.
        </p>

        <p className="mt-10 text-[11px] text-slate-600 flex items-center gap-1.5">
          Made in Slovakia <Heart className="w-3 h-3" style={{ color: '#fb7185', fill: '#fb7185' }} />
        </p>
      </main>
    </div>
  )
}

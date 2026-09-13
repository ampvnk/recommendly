'use client'
import { useState, useEffect, useRef } from 'react'
import { Heart, Check, ArrowRight, Search, Film, Tv, BookOpen, Music } from 'lucide-react'

// Auto-playing demo: someone types a recommendation → it lands in the inbox.
const DEMOS = [
  { Icon: Film,     title: 'Oppenheimer',   sub: '2023 · Christopher Nolan', from: 'Mark',   note: 'Watch it in IMAX!',        accent: '#3B82F6' },
  { Icon: BookOpen, title: 'Atomic Habits', sub: 'James Clear',              from: 'Lucy',   note: 'Changed how I think.',     accent: '#F97316' },
  { Icon: Music,    title: 'Currents',      sub: 'Tame Impala',              from: 'Tom',    note: 'Perfect late night album.', accent: '#22C55E' },
  { Icon: Tv,       title: 'Severance',     sub: '2022 · Apple TV+',         from: 'Anna',   note: 'Best show in years.',      accent: '#A78BFA' },
]

type Phase = 'typing' | 'selected' | 'sending' | 'landed'

export default function LiveDemo() {
  const [demoIdx, setDemoIdx] = useState(0)
  const [phase, setPhase] = useState<Phase>('typing')
  const [typed, setTyped] = useState('')
  const [inbox, setInbox] = useState<number[]>([3]) // start with last demo pre-landed
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  const demo = DEMOS[demoIdx]

  useEffect(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    const t = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms))

    if (phase === 'typing') {
      const target = demo.title
      if (typed.length < target.length) {
        t(() => setTyped(target.slice(0, typed.length + 1)), 65)
      } else {
        t(() => setPhase('selected'), 500)
      }
    }
    if (phase === 'selected') t(() => setPhase('sending'), 1300)
    if (phase === 'sending')  t(() => { setPhase('landed'); setInbox(prev => [demoIdx, ...prev].slice(0, 2)) }, 700)
    if (phase === 'landed')   t(() => { setTyped(''); setPhase('typing'); setDemoIdx(i => (i + 1) % DEMOS.length) }, 2600)

    return () => { timers.current.forEach(clearTimeout) }
  }, [phase, typed, demoIdx, demo.title])

  return (
    <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 md:gap-2 items-center w-full max-w-4xl mx-auto">

      {/* ── LEFT: sender form ── */}
      <div className="frost-strong rounded-3xl p-5 shadow-card ">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-2 h-2 rounded-full" style={{ background: demo.accent }} />
          <p className="text-xs font-semibold text-ink-2">Your friend opens the link</p>
        </div>

        {/* search box */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-3" />
          <div className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-sunken border border-line text-sm text-ink min-h-[40px] flex items-center">
            {phase === 'typing' ? (
              <>{typed}<span className="animate-blink text-blue-700 ml-px">|</span></>
            ) : (
              <span className="text-ink-3 text-xs">Search…</span>
            )}
          </div>
        </div>

        {/* selected result */}
        <div className={`transition-all duration-300 ${phase === 'typing' ? 'opacity-0 scale-95 h-0 overflow-hidden' : 'opacity-100 scale-100'}`}>
          <div className="flex items-center gap-3 p-3 rounded-xl border mb-3"
            style={{ borderColor: `color-mix(in srgb, ${demo.accent} 25%, transparent)`, background: `color-mix(in srgb, ${demo.accent} 5%, transparent)` }}>
            <demo.Icon className="w-6 h-6" style={{ color: demo.accent }} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-ink truncate">{demo.title}</p>
              <p className="text-[11px] text-ink-2">{demo.sub}</p>
            </div>
            <Check className="w-4 h-4" style={{ color: demo.accent }} />
          </div>
          <p className="text-xs text-ink-2 italic mb-3 px-1">"{demo.note}" <span className="text-ink-3">· {demo.from}</span></p>
          <div className={`w-full py-2.5 rounded-xl text-center text-sm font-bold text-ink transition-all duration-300 ${phase === 'sending' || phase === 'landed' ? 'scale-95 opacity-80' : ''}`}
            style={{ background: demo.accent }}>
            {phase === 'sending' ? 'Sending…' : phase === 'landed' ? '✓ Sent!' : 'Send recommendation'}
          </div>
        </div>
      </div>

      {/* ── MIDDLE: arrow ── */}
      <div className="hidden md:flex flex-col items-center justify-center px-2">
        <div className={`w-10 h-10 rounded-full frost flex items-center justify-center transition-all duration-500 ${phase === 'sending' ? 'scale-125' : ''}`}
          style={phase === 'sending' ? { boxShadow: `0 0 30px color-mix(in srgb, ${demo.accent} 50%, transparent)` } : undefined}>
          <ArrowRight className="w-4 h-4 transition-colors duration-300"
            style={{ color: phase === 'sending' || phase === 'landed' ? demo.accent : '#64748b' }} />
        </div>
      </div>

      {/* ── RIGHT: your inbox ── */}
      <div className="frost-strong rounded-3xl p-5 shadow-card ">
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-semibold text-ink-2">Your inbox</p>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white">
            {inbox.length} new
          </span>
        </div>

        <div className="flex flex-col gap-2.5 min-h-[180px]">
          {inbox.map((idx, pos) => {
            const d = DEMOS[idx]
            return (
              <div key={`${idx}-${pos}`}
                className={`p-3 rounded-2xl bg-sunken border flex gap-3 items-center ${pos === 0 && phase === 'landed' ? 'animate-pop-in' : ''}`}
                style={{ borderColor: `color-mix(in srgb, ${d.accent} 21%, transparent)` }}>
                <d.Icon className="w-5 h-5" style={{ color: d.accent }} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-ink truncate">{d.title}</p>
                  <p className="text-[10px] text-ink-3 truncate">from <span style={{ color: d.accent }}>{d.from}</span> · "{d.note}"</p>
                </div>
                <div className="flex gap-0.5 flex-shrink-0">
                  {[1,2,3].map(s => <Heart key={s} className="w-2.5 h-2.5 fill-rose-400 text-rose-700" />)}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

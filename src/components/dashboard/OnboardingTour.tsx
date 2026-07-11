'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface TourStep {
  /** matches a [data-tour="…"] element; omit for a centered card */
  target?: string
  title: string
  desc: string
}

// First-run guided tour — Apple-Watch-style coach marks. A dimmed overlay
// with a spotlight cut around the current target ([data-tour] attributes in
// DashboardView), a tooltip that explains it, and Next/Back/Skip controls.
// Steps whose target isn't in the DOM (e.g. share row before the first list
// exists) are filtered out, so the tour adapts to fresh vs. seeded accounts.
export default function OnboardingTour({ steps, finishLabel, onClose, onFinish }: {
  steps: TourStep[]
  finishLabel: string
  onClose: () => void      // skip / X — just remember it's been seen
  onFinish: () => void     // last-step CTA
}) {
  // Resolve which steps actually have something to point at (once, on mount)
  const active = useMemo(
    () => steps.filter(s => !s.target || document.querySelector(`[data-tour="${s.target}"]`)),
    [steps]
  )
  const [idx, setIdx] = useState(0)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const rafRef = useRef(0)

  const step = active[idx]
  const isLast = idx === active.length - 1

  // Track the target's rect every frame — survives scroll, resize and layout
  // shifts without event-listener bookkeeping. One getBoundingClientRect per
  // frame is negligible.
  useEffect(() => {
    if (!step?.target) { setRect(null); return }
    const el = document.querySelector(`[data-tour="${step.target}"]`)
    if (!el) { setRect(null); return }
    el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    let prev = ''
    const track = () => {
      const r = el.getBoundingClientRect()
      const key = `${r.left | 0},${r.top | 0},${r.width | 0},${r.height | 0}`
      if (key !== prev) { prev = key; setRect(r) }
      rafRef.current = requestAnimationFrame(track)
    }
    rafRef.current = requestAnimationFrame(track)
    return () => cancelAnimationFrame(rafRef.current)
  }, [step])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!step) return null

  // Tooltip placement: under the target when there's room, otherwise above;
  // horizontally clamped to the viewport.
  const CARD_W = 320
  const pad = 12
  let cardStyle: React.CSSProperties
  if (step.target && rect) {
    const below = rect.bottom + 170 < window.innerHeight
    const left = Math.min(Math.max(rect.left + rect.width / 2 - CARD_W / 2, pad), window.innerWidth - CARD_W - pad)
    cardStyle = {
      position: 'fixed',
      left,
      width: CARD_W,
      ...(below ? { top: rect.bottom + 14 } : { bottom: window.innerHeight - rect.top + 14 }),
    }
  } else {
    cardStyle = { position: 'fixed', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: CARD_W }
  }

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-label="Dashboard tour">
      {/* Dim + spotlight. The overlay eats clicks so users navigate via the card. */}
      {step.target && rect ? (
        <div
          className="absolute rounded-2xl pointer-events-none transition-all duration-300 ease-out"
          style={{
            left: rect.left - 8, top: rect.top - 8,
            width: rect.width + 16, height: rect.height + 16,
            boxShadow: '0 0 0 9999px rgba(2,6,23,0.82)',
            border: '2px solid rgba(96,165,250,0.9)',
          }}
        >
          {/* Pulse ring — “press here” affordance */}
          <span className="absolute -inset-1 rounded-2xl border-2 border-blue-400/50 animate-ping" style={{ animationDuration: '1.6s' }} />
        </div>
      ) : (
        <div className="absolute inset-0 bg-[#020617]/85 backdrop-blur-[2px]" />
      )}

      {/* Card */}
      <div className="frost-strong rounded-2xl p-4 shadow-2xl shadow-black/60 animate-pop-in max-w-[calc(100vw-24px)]" style={cardStyle}>
        {!step.target && (
          <span className="w-9 h-9 rounded-xl flex items-center justify-center text-white mb-3 bg-brand">
            <Sparkles className="w-4 h-4" />
          </span>
        )}
        <h3 className="text-sm font-black text-white mb-1">{step.title}</h3>
        <p className="text-[13px] text-slate-400 leading-relaxed">{step.desc}</p>

        <div className="flex items-center justify-between mt-4">
          {/* Progress dots */}
          <div className="flex items-center gap-1.5">
            {active.map((_, i) => (
              <span key={i} className={cn('rounded-full transition-all', i === idx ? 'w-4 h-1.5 bg-blue-400' : 'w-1.5 h-1.5 bg-white/20')} />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button onClick={onClose} className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-500 hover:text-slate-300 transition-colors">
              Skip
            </button>
            {idx > 0 && (
              <button onClick={() => setIdx(i => i - 1)} aria-label="Back"
                className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-all">
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => (isLast ? onFinish() : setIdx(i => i + 1))}
              className="flex items-center gap-1.5 px-3.5 h-8 rounded-full text-xs font-bold text-white transition-all hover:-translate-y-px shadow-[0_8px_20px_rgba(59,130,246,0.35)] bg-brand"
            >
              {isLast ? finishLabel : 'Next'}
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

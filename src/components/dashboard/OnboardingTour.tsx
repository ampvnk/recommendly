'use client'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface TourStep {
  /** matches a [data-tour="…"] element; omit for a centered card */
  target?: string
  title: string
  desc: string
}

/** Breathing room between the spotlight and the card, and the card and the edge. */
const GAP = 14

// First-run guided tour. A dimmed overlay with a spotlight cut around the
// current target ([data-tour] attributes in DashboardView), a card that
// explains it, and Next/Back/Skip controls. Steps whose target isn't in the
// DOM (e.g. the share row before the first list exists) are filtered out, so
// the tour adapts to fresh vs. seeded accounts.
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
  const [vh, setVh] = useState(0)
  const rafRef = useRef(0)
  const cardRef = useRef<HTMLDivElement>(null)
  const [cardH, setCardH] = useState(0)

  const step = active[idx]
  const isLast = idx === active.length - 1

  // Track the target's rect every frame — survives scroll, resize and layout
  // shifts without event-listener bookkeeping. One getBoundingClientRect per
  // frame is negligible.
  useEffect(() => {
    setVh(window.innerHeight)
    if (!step?.target) { setRect(null); return }
    const el = document.querySelector(`[data-tour="${step.target}"]`)
    if (!el) { setRect(null); return }
    // 'center' is safe now that the card dodges the spotlight, and it leaves
    // room on both sides instead of pinning the target under a sticky header.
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

  // Measure the card so the placement maths below knows what it is fitting.
  // offsetHeight is a layout value, so the pop-in scale does not disturb it.
  const measure = useCallback(() => {
    if (cardRef.current) setCardH(cardRef.current.offsetHeight)
  }, [])
  useLayoutEffect(measure, [measure, step, active.length])

  useEffect(() => {
    const onResize = () => { setVh(window.innerHeight); measure() }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [measure])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  /**
   * Where the card goes.
   *
   * It used to sit dead-centre always, which on a phone is exactly where the
   * highlighted element usually is — so the explanation covered the thing it
   * was explaining. Here the card takes whichever side of the spotlight it
   * fits in, below first, and when neither side fits it takes the roomier one
   * and is clamped inside the viewport so at worst it overlaps the edge of the
   * target rather than the middle of it.
   *
   * Positioned with `top`, never a transform: the card's pop-in keyframes end
   * on `transform: scale(1)` with fill:both, which would permanently override
   * an inline translate. That was the old "card stuck off-screen" bug.
   */
  const top = useMemo(() => {
    if (!rect || !vh || !cardH) return null
    const below = vh - rect.bottom - GAP * 2
    const above = rect.top - GAP * 2
    if (below >= cardH) return rect.bottom + GAP
    if (above >= cardH) return rect.top - GAP - cardH
    return below >= above
      ? Math.max(GAP, vh - cardH - GAP)   // as low as it will go
      : GAP                                // as high as it will go
  }, [rect, vh, cardH])

  if (!step) return null

  const spotlit = Boolean(step.target && rect)

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-label="Dashboard tour">
      {/* Dim + spotlight. The overlay eats clicks so users navigate via the card. */}
      {spotlit && rect ? (
        <div
          className="absolute rounded-2xl pointer-events-none transition-all duration-300 ease-out"
          style={{
            left: rect.left - 8, top: rect.top - 8,
            width: rect.width + 16, height: rect.height + 16,
            boxShadow: '0 0 0 9999px color-mix(in srgb, var(--ink) 78%, transparent)',
            border: '2px solid var(--brand)',
          }}
        >
          {/* Pulse ring — "press here" affordance */}
          <span className="absolute -inset-1 rounded-2xl border-2 animate-ping"
            style={{ borderColor: 'color-mix(in srgb, var(--brand) 50%, transparent)', animationDuration: '1.6s' }} />
        </div>
      ) : (
        <div className="absolute inset-0" style={{ background: 'color-mix(in srgb, var(--ink) 60%, transparent)' }} />
      )}

      {/* Card. Centred when there is nothing to point at, otherwise parked
          clear of the spotlight by the maths above. `invisible` for the first
          frame only, while the height is being measured — placing it before
          then would make it jump. */}
      <div
        className={cn(
          'absolute left-0 right-0 flex justify-center px-4 pointer-events-none',
          spotlit ? '' : 'top-0 bottom-0 items-center'
        )}
        style={spotlit ? { top: top ?? 0, visibility: top === null ? 'hidden' : 'visible' } : undefined}
      >
        <div ref={cardRef} className="frost-strong rounded-card p-4 animate-pop-in w-full max-w-[320px] pointer-events-auto">
          {!step.target && (
            <span className="w-9 h-9 rounded-ui flex items-center justify-center text-white mb-3 bg-brand">
              <Sparkles className="w-4 h-4" />
            </span>
          )}
          <h3 className="text-sm font-black text-ink mb-1">{step.title}</h3>
          <p className="text-[13px] text-ink-2 leading-relaxed">{step.desc}</p>

          <div className="flex items-center justify-between mt-4">
            {/* Progress dots */}
            <div className="flex items-center gap-1.5">
              {active.map((_, i) => (
                <span key={i} className={cn('rounded-full transition-all', i === idx ? 'w-4 h-1.5 bg-brand' : 'w-1.5 h-1.5 bg-line')} />
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button onClick={onClose} className="px-2.5 py-1.5 text-[11px] font-semibold text-ink-3 hover:text-ink-2 transition-colors">
                Skip
              </button>
              {idx > 0 && (
                <button onClick={() => setIdx(i => i - 1)} aria-label="Back"
                  className="w-8 h-8 rounded-full bg-sunken border border-line flex items-center justify-center text-ink-2 hover:text-ink transition-colors">
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                onClick={() => (isLast ? onFinish() : setIdx(i => i + 1))}
                className="flex items-center gap-1.5 px-3.5 h-8 rounded-full text-xs font-bold text-white bg-brand shadow-lift transition-transform hover:-translate-y-px"
              >
                {isLast ? finishLabel : 'Next'}
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

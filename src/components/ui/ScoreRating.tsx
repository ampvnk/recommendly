'use client'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Gauge, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { scoreColor, formatScore, SCORE_RAMP } from '@/lib/score'

/**
 * A 0.0–10.0 score, in tenths.
 *
 * Closed, it is a square: the number when there is one, a gauge when there is
 * not. Tapping it unrolls the slider. The scale itself lives in lib/score, so
 * the server can render a score without pulling in this client component.
 */
export default function ScoreRating({
  value,
  onChange,
  readonly = false,
  size = 'md',
}: {
  value: number | null
  onChange?: (v: number | null) => void
  readonly?: boolean
  size?: 'sm' | 'md'
}) {
  const [open, setOpen] = useState(false)
  // Local while dragging so the number tracks the thumb without a round trip
  const [draft, setDraft] = useState(value ?? 5)
  const boxRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)

  /**
   * The panel is portalled to the body and positioned in fixed coordinates.
   *
   * It has to be: every surface this control sits on — the card, the poster
   * tile — clips its own overflow to keep its rounded corners, so a panel
   * nested inside one is cut off at the edge. Rendering it outside and placing
   * it by hand is the only way it escapes.
   */
  const place = useCallback(() => {
    const b = btnRef.current?.getBoundingClientRect()
    if (!b) return
    const W = 224, H = 168, M = 8
    const below = window.innerHeight - b.bottom - M
    setPos({
      top: below >= H ? b.bottom + M : Math.max(M, b.top - M - H),
      left: Math.min(Math.max(M, b.left), window.innerWidth - W - M),
    })
  }, [])

  useLayoutEffect(() => { if (open) place() }, [open, place])

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (!boxRef.current?.contains(t) && !panelRef.current?.contains(t)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    // The page behind it still scrolls, so the panel follows rather than
    // closing: a slider that vanishes because a thumb brushed the page is worse
    // than one that moves.
    const follow = () => place()
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', follow, true)
    window.addEventListener('resize', follow)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', follow, true)
      window.removeEventListener('resize', follow)
    }
  }, [open, place])

  const rated = value !== null && value !== undefined
  const colour = scoreColor(rated ? value : draft)
  // The manual's score pill: the number in mono, in ink. The red-to-green
  // ramp survives as a dot, because colour here is a marker, not the text.
  const pill = size === 'sm' ? 'h-7 px-2 text-[12px] gap-1.5' : 'h-8 px-2.5 text-[13px] gap-1.5'

  const square = (
    <span
      className={cn(
        'inline-flex items-center rounded-full border font-mono tabular-nums transition-colors whitespace-nowrap',
        rated ? 'bg-paper border-line text-ink' : 'bg-transparent border-dashed border-line-firm text-ink-3 hover:text-ink hover:border-ink-3',
        pill
      )}
    >
      {rated ? (
        <>
          <span aria-hidden className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: colour }} />
          <span>{formatScore(value)}<span className="text-ink-3">/10</span></span>
        </>
      ) : (
        <><Gauge className="w-3.5 h-3.5" /> score</>
      )}
    </span>
  )

  if (readonly || !onChange) return square

  return (
    <div className="relative inline-block" ref={boxRef}>
      <button
        ref={btnRef}
        type="button"
        // The draft is seeded here rather than synced from a prop in an
        // effect: it only ever matters while the panel is open.
        onClick={() => { if (!open) setDraft(value ?? 5); setOpen(o => !o) }}
        aria-label={rated ? `Score ${formatScore(value)} out of 10` : 'Score this'}
        aria-expanded={open}
        className="block rounded-full"
      >
        {square}
      </button>

      {open && pos !== null && createPortal(
        // Wrapped, because globals.css forces `position: relative` on every
        // direct child of <body> — portalling the fixed panel straight there
        // silently turns it into a relative box. The wrapper takes that rule
        // and the panel inside keeps its fixed positioning, since a relative
        // ancestor is not a containing block for it.
        <div>
        <div
          ref={panelRef}
          className="animate-score-open fixed z-[90] w-56 p-3 rounded-card
            bg-surface border border-line-firm shadow-lift"
          style={{ top: pos.top, left: pos.left, transformOrigin: 'top left' }}
          // The card this sits in is a link on some screens; keep drags local.
          onPointerDown={e => e.stopPropagation()}
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-baseline justify-between mb-2">
            <span className="flex items-center gap-2 font-mono text-2xl tabular-nums leading-none text-ink">
              <span aria-hidden className="w-2.5 h-2.5 rounded-full" style={{ background: colour }} />
              {formatScore(draft)}
            </span>
            <span className="font-mono text-xs text-ink-3">out of 10</span>
          </div>

          <input
            type="range"
            min={0}
            max={10}
            step={0.1}
            value={draft}
            onChange={e => setDraft(Number(e.target.value))}
            // Commit on release, not on every tenth: dragging across the track
            // would otherwise fire a hundred writes.
            onPointerUp={() => onChange(draft)}
            onKeyUp={() => onChange(draft)}
            aria-label="Score"
            className="score-range"
            style={{ ['--score-ramp' as string]: SCORE_RAMP, ['--score-color' as string]: colour }}
          />

          <div className="flex items-center justify-between mt-1">
            <span className="font-mono text-[11px] text-ink-3">0</span>
            <span className="font-mono text-[11px] text-ink-3">10</span>
          </div>

          <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-line">
            <button
              type="button"
              onClick={() => { onChange(null); setOpen(false) }}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-ink-3 hover:text-ink transition-colors"
            >
              <X className="w-3 h-3" /> Clear
            </button>
            <button
              type="button"
              onClick={() => { onChange(draft); setOpen(false) }}
              className="h-7 px-3 rounded-ui text-white text-[11px] font-bold bg-brand transition-transform"
            >
              Done
            </button>
          </div>
        </div>
        </div>,
        document.body
      )}
    </div>
  )
}

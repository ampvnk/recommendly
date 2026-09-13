'use client'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Gauge, X } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * A 0.0–10.0 score, in tenths.
 *
 * Closed, it is a square: the number when there is one, a gauge when there is
 * not. Tapping it unrolls the slider.
 *
 * The colour is mixed from the category tokens rather than fixed hexes, so the
 * ramp follows the theme like everything else. Two stages, not one: mixing red
 * straight into green passes through mud around the middle, where most scores
 * land, so it goes red → amber → green with the turn at 5.
 */
export function scoreColor(v: number): string {
  const t = Math.max(0, Math.min(10, v))
  return t <= 5
    ? `color-mix(in oklab, var(--cat-books) ${(t / 5) * 100}%, var(--cat-games))`
    : `color-mix(in oklab, var(--cat-music) ${((t - 5) / 5) * 100}%, var(--cat-books))`
}

/** Always one decimal: 7 is 7.0, so the numbers stay the same width. */
export function formatScore(v: number): string {
  return v.toFixed(1)
}

/** The track's gradient, sampled along the same ramp the thumb uses. */
const RAMP = `linear-gradient(to right, ${[0, 2.5, 5, 7.5, 10]
  .map(v => scoreColor(v))
  .join(', ')})`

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
  const box = size === 'sm' ? 'w-9 h-7 text-[12px]' : 'w-11 h-8 text-[13px]'

  const square = (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-ui border font-black tabular-nums transition-colors',
        box
      )}
      style={rated
        ? {
            background: `color-mix(in srgb, ${colour} 14%, transparent)`,
            borderColor: `color-mix(in srgb, ${colour} 40%, transparent)`,
            color: colour,
          }
        : { background: 'var(--surface)', borderColor: 'var(--line-firm)', color: 'var(--ink-3)' }}
    >
      {rated ? formatScore(value) : <Gauge className="w-4 h-4" />}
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
        className="block transition-transform hover:-translate-y-0.5 active:translate-y-0"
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
            <span className="text-2xl font-black tabular-nums leading-none" style={{ color: colour }}>
              {formatScore(draft)}
            </span>
            <span className="text-[11px] font-bold text-ink-3">out of 10</span>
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
            style={{ ['--score-ramp' as string]: RAMP, ['--score-color' as string]: colour }}
          />

          <div className="flex items-center justify-between mt-1">
            <span className="text-[10px] font-bold text-ink-3">0</span>
            <span className="text-[10px] font-bold text-ink-3">10</span>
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
              className="h-7 px-3 rounded-ui text-white text-[11px] font-bold bg-brand transition-transform hover:-translate-y-0.5"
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

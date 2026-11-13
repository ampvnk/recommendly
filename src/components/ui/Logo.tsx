import { cn } from '@/lib/utils'

/**
 * The mark: an inbox tray with something dropping into it.
 *
 * Drawn from the theme rather than fixed hexes, so it is cobalt with white
 * strokes on paper and #8EA2FF with dark strokes at night — exactly the two
 * versions the manual shows. It is never rotated, recoloured by category or
 * set on a photo.
 */
export const MARK_PATHS = {
  tray: 'M15 36 h9 l4 6 h8 l4 -6 h9 v8 a5 5 0 0 1 -5 5 h-24 a5 5 0 0 1 -5 -5 z',
  arrow: 'M32 13 v20 M25 26 l7 7 l7 -7',
}

export default function Logo({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className={cn('flex-shrink-0 block', className)}>
      <rect x="2" y="2" width="60" height="60" rx="16" style={{ fill: 'var(--brand)' }} />
      <path d={MARK_PATHS.tray} fill="none" strokeWidth="3.2" strokeLinejoin="round" style={{ stroke: 'var(--on-brand)' }} />
      <path d={MARK_PATHS.arrow} fill="none" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: 'var(--on-brand)' }} />
    </svg>
  )
}

/** Mark and name together. The name is lowercase and set in Bricolage, with
 *  the gap and proportions of the manual's lockup (mark ≈ 1.25× the type). */
export function Wordmark({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center', className)} style={{ gap: Math.round(size * 0.34) }}>
      <Logo size={Math.round(size * 1.25)} />
      <span className="font-display font-bold text-ink leading-none" style={{ fontSize: size, letterSpacing: '-0.04em' }}>
        recommendly
      </span>
    </span>
  )
}

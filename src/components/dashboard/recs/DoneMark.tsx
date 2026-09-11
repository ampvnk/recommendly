import { cn } from '@/lib/utils'

/**
 * The "done" indicator on Watched it / Read it / Played it buttons.
 *
 * Empty circle while the item is still in the inbox; the tick draws itself
 * along its own path when the button is hovered, so the button previews what
 * clicking will do instead of already looking green and finished.
 *
 * Requires `group/done` on the button wrapping it.
 * pathLength={1} normalises the stroke so dashoffset works at any icon size.
 */
export default function DoneMark({ done, className = 'w-4 h-4' }: { done: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn(className, 'flex-shrink-0 overflow-visible')} aria-hidden>
      <circle
        cx="12" cy="12" r="9.25"
        stroke="currentColor" strokeWidth="2"
        className={cn(
          'origin-center transition-all duration-300 ease-out',
          done ? 'opacity-100' : 'opacity-50 group-hover/done:opacity-100 group-hover/done:scale-110'
        )}
      />
      <path
        d="M7.6 12.3l3.1 3.1 5.8-6.2"
        stroke="currentColor" strokeWidth="2.4"
        strokeLinecap="round" strokeLinejoin="round"
        pathLength={1} strokeDasharray="1"
        className={cn(
          'transition-all duration-300 ease-out',
          done
            ? '[stroke-dashoffset:0]'
            : '[stroke-dashoffset:1] delay-75 group-hover/done:[stroke-dashoffset:0]'
        )}
      />
    </svg>
  )
}

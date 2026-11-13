import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * The one shape every dead end takes. See /dizajnm → States.
 *
 * Three parts, always in this order: what happened, what it means, and
 * exactly one way onward. A second button turns a dead end into a decision
 * nobody asked for, and a dead end with no button at all is where people
 * leave, so the action is not optional.
 *
 * `tone` is a category hue, passed as a CSS variable. Hex alpha cannot be
 * appended to var(), so the wash and the border are mixed instead — that is
 * also what keeps them correct after a theme switch.
 */

export const deadEndAction =
  'group inline-flex items-center justify-center gap-2 min-h-12 px-[22px] rounded-ui ' +
  'text-white text-[15px] font-semibold bg-brand hover:brightness-110 ' +
  'transition-[filter] focus-visible:outline-none ' +
  'focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 ' +
  'focus-visible:ring-offset-[var(--paper)]'

export function DeadEndArrow() {
  return <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
}

export default function DeadEnd({
  icon: Icon,
  tone,
  label,
  title,
  body,
  children,
  footer,
  className,
}: {
  icon: React.ElementType
  /** A `var(--cat-*)` hue. Omitted means the neutral, sunken tile. */
  tone?: string
  /** Small tracked line above the title, e.g. a status code. */
  label?: string
  title: React.ReactNode
  body: React.ReactNode
  /** The single way onward. */
  children: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('w-full max-w-md text-center', className)}>
      <span
        className="w-14 h-14 rounded-ui flex items-center justify-center mx-auto mb-5 border"
        style={{
          background: tone ? `color-mix(in srgb, ${tone} 12%, transparent)` : 'var(--sunken)',
          borderColor: tone ? `color-mix(in srgb, ${tone} 32%, transparent)` : 'var(--line)',
        }}
      >
        <Icon className="w-7 h-7" style={{ color: tone ?? 'var(--ink-3)' }} />
      </span>

      {label && (
        <p className="font-mono text-xs uppercase tracking-[0.06em] text-ink-3 mb-2">
          {label}
        </p>
      )}

      <h1 className="font-display text-[32px] sm:text-[40px] leading-[1.1] font-bold text-ink text-balance">
        {title}
      </h1>
      <p className="text-ink-2 text-base mt-3 leading-relaxed text-pretty">{body}</p>

      <div className="mt-7 flex flex-col items-center gap-3">{children}</div>

      {footer && <div className="mt-6">{footer}</div>}
    </div>
  )
}

/** The action, when it is a plain navigation. */
export function DeadEndLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={deadEndAction}>
      {children} <DeadEndArrow />
    </Link>
  )
}

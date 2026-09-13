/**
 * Status marker, not a control. It is the first thing to go when the bar runs
 * out of room on a narrow phone — see SiteNav.
 */
export default function BetaBadge({ className = '' }: { className?: string }) {
  return (
    <span
      className={`px-1.5 py-0.5 rounded-md border text-[9px] font-bold tracking-wider uppercase leading-none ${className}`}
      style={{
        background: 'var(--brand-wash)',
        borderColor: 'color-mix(in srgb, var(--brand) 32%, transparent)',
        color: 'var(--brand-ink)',
      }}
    >
      Beta
    </span>
  )
}

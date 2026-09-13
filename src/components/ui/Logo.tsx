import { cn } from '@/lib/utils'

/**
 * The mark. One component, because it was spelled out at nineteen call sites
 * with five different corner radii.
 *
 * The radius is a ratio, not a rounded-* class. The favicon is a 64px tile
 * with a 14px radius, so the corner is 21.875% of the side — and a fixed class
 * cannot hold that: rounded-lg is 29% of a 28px tile but 17% of a 48px one, so
 * the same class draws a rounder mark the smaller it gets. That is why the nav
 * mark looked round next to the favicon.
 *
 * Font size follows the same rule: 40px of 64px in the favicon, so 0.625.
 */
export default function Logo({
  size = 28,
  className,
}: {
  size?: number
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex items-center justify-center flex-shrink-0',
        'text-white font-black leading-none select-none bg-brand',
        className
      )}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.21875,
        fontSize: size * 0.625,
      }}
    >
      R
    </span>
  )
}

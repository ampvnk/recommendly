import type { Category } from '@/types'
import { CATEGORY_META } from '@/lib/categories'
import { cn } from '@/lib/utils'

/**
 * Category colour is only ever a dot, a stripe or a tile. The words next to
 * it stay in ink, so a label is readable whatever the hue — amber and teal
 * as text would not be.
 */
export function CategoryTile({ category, size = 20, className }: { category: Category; size?: number; className?: string }) {
  return (
    <span aria-hidden className={cn('inline-block flex-shrink-0', className)}
      style={{ width: size, height: size, borderRadius: Math.max(4, Math.round(size * 0.3)), background: CATEGORY_META[category].accent }} />
  )
}

/** A larger tile that also carries the category's icon, for places where
 *  there is no poster to show (Places, or a title without artwork). */
export function CategoryIconTile({ category, size = 44, className }: { category: Category; size?: number; className?: string }) {
  const { Icon, accent } = CATEGORY_META[category]
  return (
    <span aria-hidden className={cn('inline-flex items-center justify-center flex-shrink-0 text-white', className)}
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.22), background: accent }}>
      <Icon style={{ width: size * 0.45, height: size * 0.45 }} strokeWidth={2} />
    </span>
  )
}

/** The pill from the manual: a tile, then the label in ink. */
export default function CategoryBadge({ category, className }: { category: Category; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-surface border border-line text-sm font-medium text-ink', className)}>
      <CategoryTile category={category} size={18} />
      {CATEGORY_META[category].label}
    </span>
  )
}

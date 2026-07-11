import { CATEGORY_CONFIG, type Category } from '@/types'
import { cn } from '@/lib/utils'

export default function CategoryBadge({ category, className }: { category: Category; className?: string }) {
  const cfg = CATEGORY_CONFIG[category]
  return (
    <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full', cfg.bgColor, cfg.textColor, className)}>
      {cfg.label}
    </span>
  )
}

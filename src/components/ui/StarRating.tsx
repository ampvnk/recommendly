'use client'
import { Heart } from 'lucide-react'
import { cn } from '@/lib/utils'

// Heart-based 1–5 rating. `accent` tints filled hearts (category color);
// defaults to rose when not provided.
export default function StarRating({
  value,
  onChange,
  readonly = false,
  accent = '#fb7185',
}: {
  value: number | null
  onChange?: (v: number) => void
  readonly?: boolean
  accent?: string
}) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((heart) => {
        const filled = (value ?? 0) >= heart
        return (
          <button
            key={heart}
            type="button"
            onClick={() => !readonly && onChange?.(heart)}
            disabled={readonly}
            className={cn('transition-transform duration-100', !readonly && 'hover:scale-125 active:scale-90')}
          >
            <Heart
              className="w-4 h-4 transition-colors"
              style={filled
                ? { color: accent, fill: accent }
                : { color: 'rgba(255,255,255,0.2)' }}
            />
          </button>
        )
      })}
    </div>
  )
}

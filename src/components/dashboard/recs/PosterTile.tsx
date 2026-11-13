'use client'
import Image from 'next/image'
import { Check, Trash2, Archive, RotateCcw } from 'lucide-react'
import type { Recommendation, Category } from '@/types'
import { CATEGORY_DONE } from '@/lib/categories'
import { CategoryIconTile } from '@/components/ui/CategoryBadge'
import ScoreRating from '@/components/ui/ScoreRating'
import { scoreColor, formatScore } from '@/lib/score'
import DoneMark from './DoneMark'
import { cn } from '@/lib/utils'

// ── Poster tile (squares view) ───────────────────────────────────
export default function PosterTile({ rec, listCategory, onUpdate, onDelete, onDone, selected, onSelect, selectMode, groupCount = 1 }: {
  rec: Recommendation; listCategory: Category
  onUpdate: (id: string, patch: Partial<Recommendation>) => void
  onDelete: (id: string) => void
  onDone: (id: string) => void
  selected: boolean
  onSelect: (id: string) => void
  selectMode: boolean
  groupCount?: number
}) {
  const meta = rec.item_metadata
  const isArchived = rec.status === 'archived'
  const isDone = rec.status === 'completed'
  const doneCfg = CATEGORY_DONE[listCategory]

  return (
    <div
      className={cn(
        'relative rounded-card overflow-hidden border bg-sunken group transition-colors aspect-[2/3]',
        selected ? 'border-brand ring-2 ring-brand' : 'border-line hover:border-line-firm',
        selectMode && 'cursor-pointer',
      )}
      onClick={selectMode ? () => onSelect(rec.id) : undefined}
    >
      {listCategory !== 'places' && meta?.poster_url
        ? <Image src={meta.poster_url} alt={rec.item_title} fill className="object-cover" sizes="(max-width: 640px) 33vw, 180px" />
        : (
          <div className="absolute inset-0 flex items-start justify-start p-3 bg-surface">
            <CategoryIconTile category={listCategory} size={40} />
          </div>
        )
      }

      {/* Select check */}
      {(selectMode || selected) && (
        <button onClick={e => { e.stopPropagation(); onSelect(rec.id) }}
          aria-label={selected ? 'Deselect' : 'Select'}
          className={cn('absolute top-2 left-2 z-20 w-6 h-6 rounded-md flex items-center justify-center border transition-colors',
            selected ? 'bg-brand border-transparent' : 'bg-surface border-line-firm'
          )}>
          {selected && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
        </button>
      )}

      {/* Always-visible title plate — a poster nobody can read is just wallpaper,
          and on touch devices the hover overlay never opens. */}
      {/* Always light text: it sits on a dark scrim over artwork in both themes. */}
      <div className="absolute inset-x-0 bottom-0 z-10 pt-10 pb-2.5 px-2.5 bg-gradient-to-t from-[#121315] via-[#121315]/80 to-transparent group-hover:opacity-0 transition-opacity">
        <p className="text-[13px] font-semibold text-[#F1F0EB] leading-tight line-clamp-2">{rec.item_title}</p>
        {rec.recommender_name && (
          <p className="font-mono text-[10px] text-[#C3C6CC] mt-0.5 truncate">from {rec.recommender_name}</p>
        )}
      </div>

      {/* Hover overlay — full detail + actions */}
      <div className="absolute inset-0 z-10 bg-[#121315]/90 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex flex-col justify-end p-3">
        <p className="text-[13px] font-semibold text-[#F1F0EB] leading-tight line-clamp-2">{rec.item_title}</p>
        {rec.recommender_name && <p className="font-mono text-[10px] text-[#C3C6CC] mt-0.5 truncate">from {rec.recommender_name}</p>}
        {rec.recommender_note && (
          <p className="text-[11px] text-[#C3C6CC] leading-snug line-clamp-2 mt-1">{rec.recommender_note}</p>
        )}
        <div className="mt-2" onClick={e => e.stopPropagation()}>
          <ScoreRating value={rec.rating} onChange={v => onUpdate(rec.id, { rating: v })} size="sm" />
        </div>
        <div className="flex gap-1.5 mt-2" onClick={e => e.stopPropagation()}>
          <button
            onClick={() => onDone(rec.id)}
            title={isDone ? 'Undo' : `${doneCfg.verb}, saves it to your library`}
            className={cn('group/done flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-semibold transition-colors',
              isDone ? 'text-[#5CC98C] bg-[#5CC98C]/15' : 'text-[#121315] bg-[#F1F0EB] hover:bg-white')}
          >
            <DoneMark done={isDone} className="w-3.5 h-3.5" />
            {isDone ? doneCfg.done : doneCfg.verb}
          </button>
          <button
            onClick={() => onUpdate(rec.id, { status: isArchived ? 'new' : 'archived' })}
            title={isArchived ? 'Restore' : 'Archive'}
            aria-label={isArchived ? 'Restore' : 'Archive'}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#F1F0EB] bg-white/10 hover:bg-white/20 transition-colors"
          >{isArchived ? <RotateCcw className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}</button>
          <button
            onClick={() => onDelete(rec.id)}
            title="Delete"
            aria-label="Delete"
            className="ml-auto w-7 h-7 rounded-lg flex items-center justify-center text-[#F1F0EB] bg-white/10 hover:text-[#F08A80] hover:bg-white/20 transition-colors"
          ><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
      </div>

      {/* Multi-recommend chip */}
      {groupCount > 1 && (
        <span className="absolute top-2 right-2 z-20 px-2 py-0.5 rounded-full bg-surface border border-line font-mono text-[11px] text-ink">
          ×{groupCount}
        </span>
      )}

      {/* Score badge (always visible if rated) */}
      {rec.rating !== null && rec.rating !== undefined ? (
        <span
          className={cn(
            'absolute z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded-full border bg-surface border-line font-mono text-[11px] text-ink tabular-nums group-hover:opacity-0 transition-opacity',
            groupCount > 1 ? 'top-9 right-2' : 'top-2 right-2'
          )}
        >
          <span aria-hidden className="w-1.5 h-1.5 rounded-full" style={{ background: scoreColor(rec.rating) }} />
          {formatScore(rec.rating)}
        </span>
      ) : null}
    </div>
  )
}

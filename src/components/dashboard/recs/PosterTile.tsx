'use client'
import Image from 'next/image'
import { Check, Trash2, Archive, RotateCcw } from 'lucide-react'
import type { Recommendation, Category } from '@/types'
import { CATEGORY_CONFIG } from '@/types'
import { CATEGORY_ICON, CATEGORY_DONE } from '@/lib/categories'
import StarRating from '@/components/ui/StarRating'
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
  const Icon = CATEGORY_ICON[listCategory]

  return (
    <div
      className={cn(
        'relative rounded-xl overflow-hidden border bg-black/40 group transition-all aspect-[2/3]',
        selected ? 'border-blue-500/60 ring-2 ring-blue-500/40' : 'border-white/10 hover:border-white/25',
        selectMode && 'cursor-pointer'
      )}
      onClick={selectMode ? () => onSelect(rec.id) : undefined}
    >
      {listCategory === 'places' ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center"
          style={{ background: `linear-gradient(160deg, ${CATEGORY_CONFIG.places.color}26, ${CATEGORY_CONFIG.places.color}06)` }}>
          <Icon className="w-7 h-7" style={{ color: CATEGORY_CONFIG.places.color }} />
          <p className="text-xs font-bold text-white leading-tight line-clamp-2">{rec.item_title}</p>
          {meta?.description && (
            <p className="text-[10px] text-slate-400 leading-tight line-clamp-2">{meta.description}</p>
          )}
        </div>
      ) : meta?.poster_url
        ? <Image src={meta.poster_url} alt={rec.item_title} fill className="object-cover" sizes="(max-width: 640px) 33vw, 160px" />
        : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-600 p-2">
            <Icon className="w-7 h-7" />
            <p className="text-[10px] text-center leading-tight text-slate-500 line-clamp-3">{rec.item_title}</p>
          </div>
        )
      }

      {/* Select check */}
      {(selectMode || selected) && (
        <button onClick={e => { e.stopPropagation(); onSelect(rec.id) }}
          className={cn('absolute top-1.5 left-1.5 z-10 w-5 h-5 rounded flex items-center justify-center border transition-all',
            selected ? 'bg-blue-600 border-blue-500' : 'bg-black/60 border-white/30'
          )}>
          {selected && <Check className="w-3 h-3 text-white" />}
        </button>
      )}

      {/* Hover overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2.5">
        <p className="text-xs font-bold text-white leading-tight line-clamp-2">{rec.item_title}</p>
        {rec.recommender_name && <p className="text-[10px] text-blue-400 mt-0.5 truncate">from {rec.recommender_name}</p>}
        <div className="mt-1.5" onClick={e => e.stopPropagation()}>
          <StarRating value={rec.rating} onChange={v => onUpdate(rec.id, { rating: v })} accent={CATEGORY_CONFIG[listCategory].color} />
        </div>
        <div className="flex gap-1 mt-1.5" onClick={e => e.stopPropagation()}>
          <button
            onClick={() => onDone(rec.id)}
            title={rec.status === 'completed' ? 'Undo' : `${CATEGORY_DONE[listCategory].verb} — saves it to your library`}
            className={cn('flex items-center gap-1 h-6 px-2 rounded-full text-[10px] font-bold transition-all',
              rec.status === 'completed' ? 'text-green-400 bg-green-500/25' : 'text-green-300 bg-white/10 hover:bg-green-500/25')}
          ><Check className="w-3 h-3" />{CATEGORY_DONE[listCategory].done}</button>
          <button
            onClick={() => onUpdate(rec.id, { status: isArchived ? 'new' : 'archived' })}
            title={isArchived ? 'Restore' : 'Archive'}
            className="w-6 h-6 rounded-full flex items-center justify-center text-slate-300 bg-white/10 hover:bg-white/20 transition-all"
          >{isArchived ? <RotateCcw className="w-3 h-3" /> : <Archive className="w-3 h-3" />}</button>
          <button
            onClick={() => onDelete(rec.id)}
            title="Delete"
            className="w-6 h-6 rounded-full flex items-center justify-center text-slate-300 bg-white/10 hover:text-red-400 hover:bg-red-500/25 transition-all"
          ><Trash2 className="w-3 h-3" /></button>
        </div>
      </div>

      {/* Multi-recommend chip */}
      {groupCount > 1 && (
        <span className="absolute bottom-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded-md bg-amber-500/90 text-[9px] font-bold text-black">
          ×{groupCount}
        </span>
      )}

      {/* Rating badge (always visible if rated) */}
      {rec.rating ? (
        <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/70 text-[10px] font-bold text-rose-400 group-hover:opacity-0 transition-opacity">
          ♥ {rec.rating}
        </span>
      ) : null}
    </div>
  )
}

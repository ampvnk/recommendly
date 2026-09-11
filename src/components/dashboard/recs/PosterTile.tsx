'use client'
import Image from 'next/image'
import { Check, Trash2, Archive, RotateCcw } from 'lucide-react'
import type { Recommendation, Category } from '@/types'
import { CATEGORY_CONFIG } from '@/types'
import { CATEGORY_ICON, CATEGORY_DONE } from '@/lib/categories'
import StarRating from '@/components/ui/StarRating'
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
  const Icon = CATEGORY_ICON[listCategory]

  const accent = CATEGORY_CONFIG[listCategory].color
  const isDone = rec.status === 'completed'
  const doneCfg = CATEGORY_DONE[listCategory]

  return (
    <div
      className={cn(
        'relative rounded-2xl overflow-hidden border-2 bg-black/40 group transition-all aspect-[2/3] shadow-lg shadow-black/30 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/60',
        selected ? 'border-blue-500/70 ring-2 ring-blue-500/40' : 'border-white/10 hover:border-white/30',
        selectMode && 'cursor-pointer',
        isArchived && 'opacity-70'
      )}
      onClick={selectMode ? () => onSelect(rec.id) : undefined}
    >
      {listCategory === 'places' ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center"
          style={{ background: `linear-gradient(160deg, ${accent}30, ${accent}08)` }}>
          <Icon className="w-9 h-9" style={{ color: accent }} />
        </div>
      ) : meta?.poster_url
        ? <Image src={meta.poster_url} alt={rec.item_title} fill className="object-cover" sizes="(max-width: 640px) 33vw, 180px" />
        : (
          <div className="absolute inset-0 flex items-center justify-center" style={{ background: `${accent}1a` }}>
            <Icon className="w-9 h-9" style={{ color: accent }} />
          </div>
        )
      }

      {/* Select check */}
      {(selectMode || selected) && (
        <button onClick={e => { e.stopPropagation(); onSelect(rec.id) }}
          className={cn('absolute top-2 left-2 z-20 w-6 h-6 rounded-lg flex items-center justify-center border-2 transition-all',
            selected ? 'bg-blue-600 border-blue-500' : 'bg-black/70 border-white/40'
          )}>
          {selected && <Check className="w-3.5 h-3.5 text-white" />}
        </button>
      )}

      {/* Always-visible title plate — a poster nobody can read is just wallpaper,
          and on touch devices the hover overlay never opens. */}
      <div className="absolute inset-x-0 bottom-0 z-10 pt-10 pb-2.5 px-2.5 bg-gradient-to-t from-black via-black/80 to-transparent group-hover:opacity-0 transition-opacity">
        <p className="text-[13px] font-black text-white leading-tight line-clamp-2 drop-shadow">{rec.item_title}</p>
        {rec.recommender_name && (
          <p className="text-[10px] text-slate-400 mt-0.5 truncate">from {rec.recommender_name}</p>
        )}
      </div>

      {/* Hover overlay — full detail + actions */}
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-black via-black/85 to-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
        <p className="text-[13px] font-black text-white leading-tight line-clamp-2">{rec.item_title}</p>
        {rec.recommender_name && <p className="text-[10px] text-blue-400 font-bold mt-0.5 truncate">from {rec.recommender_name}</p>}
        {rec.recommender_note && (
          <p className="text-[10px] text-slate-400 italic leading-snug line-clamp-2 mt-1">&ldquo;{rec.recommender_note}&rdquo;</p>
        )}
        <div className="mt-2" onClick={e => e.stopPropagation()}>
          <StarRating value={rec.rating} onChange={v => onUpdate(rec.id, { rating: v })} accent={accent} />
        </div>
        <div className="flex gap-1.5 mt-2" onClick={e => e.stopPropagation()}>
          <button
            onClick={() => onDone(rec.id)}
            title={isDone ? 'Undo' : `${doneCfg.verb} — saves it to your library`}
            className={cn('group/done flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-bold transition-all',
              isDone ? 'text-green-300 bg-green-500/30' : 'text-slate-200 bg-white/12 hover:bg-white/25')}
          >
            <DoneMark done={isDone} className="w-3.5 h-3.5" />
            {isDone ? doneCfg.done : doneCfg.verb}
          </button>
          <button
            onClick={() => onUpdate(rec.id, { status: isArchived ? 'new' : 'archived' })}
            title={isArchived ? 'Restore' : 'Archive'}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 bg-white/12 hover:bg-white/25 transition-all"
          >{isArchived ? <RotateCcw className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}</button>
          <button
            onClick={() => onDelete(rec.id)}
            title="Delete"
            className="ml-auto w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 bg-white/12 hover:text-red-400 hover:bg-red-500/30 transition-all"
          ><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
      </div>

      {/* Multi-recommend chip */}
      {groupCount > 1 && (
        <span className="absolute top-2 right-2 z-20 px-2 py-0.5 rounded-full bg-amber-500 text-[10px] font-black text-black shadow-lg">
          {groupCount}×
        </span>
      )}

      {/* Rating badge (always visible if rated) */}
      {rec.rating ? (
        <span className={cn(
          'absolute z-20 px-2 py-0.5 rounded-full bg-black/80 border border-white/15 text-[10px] font-black text-rose-400 group-hover:opacity-0 transition-opacity',
          groupCount > 1 ? 'top-9 right-2' : 'top-2 right-2'
        )}>
          ♥ {rec.rating}
        </span>
      ) : null}
    </div>
  )
}

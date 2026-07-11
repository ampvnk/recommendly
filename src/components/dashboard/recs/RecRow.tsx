'use client'
import Image from 'next/image'
import { Check, Trash2, Archive, RotateCcw } from 'lucide-react'
import type { Recommendation, Category } from '@/types'
import { CATEGORY_CONFIG } from '@/types'
import { CATEGORY_ICON, CATEGORY_DONE } from '@/lib/categories'
import StarRating from '@/components/ui/StarRating'
import AvailabilityLinks from './AvailabilityLinks'
import { cn } from '@/lib/utils'

// ── Recommendation row (list view) ──────────────────────────────
export default function RecRow({ rec, listCategory, country, onUpdate, onDelete, onDone, selected, onSelect, selectMode, groupCount = 1 }: {
  rec: Recommendation; listCategory: Category; country: string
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
        'flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/4 backdrop-blur-xl border transition-all group',
        selected ? 'border-blue-500/50 bg-blue-500/5' : 'border-white/10 hover:bg-white/8',
        selectMode && 'cursor-pointer'
      )}
      onClick={selectMode ? () => onSelect(rec.id) : undefined}
    >
      {selectMode && (
        <button onClick={e => { e.stopPropagation(); onSelect(rec.id) }}
          className={cn('w-5 h-5 rounded flex items-center justify-center border flex-shrink-0 transition-all',
            selected ? 'bg-blue-600 border-blue-500' : 'bg-black/50 border-white/20'
          )}>
          {selected && <Check className="w-3 h-3 text-white" />}
        </button>
      )}

      {/* Thumb */}
      {listCategory === 'places' ? (
        <div className="w-8 h-8 rounded-lg border flex-shrink-0 flex items-center justify-center"
          style={{ background: `${CATEGORY_CONFIG.places.color}14`, borderColor: `${CATEGORY_CONFIG.places.color}30` }}>
          <Icon className="w-4 h-4" style={{ color: CATEGORY_CONFIG.places.color }} />
        </div>
      ) : (
        <div className="w-8 h-11 rounded-md bg-black/50 border border-white/10 flex-shrink-0 overflow-hidden">
          {meta?.poster_url
            ? <Image src={meta.poster_url} alt={rec.item_title} width={32} height={44} className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center text-slate-700"><Icon className="w-4 h-4" /></div>
          }
        </div>
      )}

      {/* Title + meta */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white truncate">
          {rec.item_title}
          {groupCount > 1 && <span className="ml-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 align-middle">×{groupCount}</span>}
        </p>
        <p className="text-[11px] text-slate-500 truncate">
          {meta?.author || meta?.artist || (listCategory === 'places' ? meta?.description : meta?.year) || ''}
          {rec.recommender_name && <> · from <span className="text-blue-400">{rec.recommender_name}</span></>}
        </p>
      </div>

      {/* Stars */}
      <div className="hidden sm:block flex-shrink-0" onClick={e => e.stopPropagation()}>
        <StarRating value={rec.rating} onChange={v => onUpdate(rec.id, { rating: v })} accent={CATEGORY_CONFIG[listCategory].color} />
      </div>

      {/* Availability */}
      <div className="hidden md:block flex-shrink-0" onClick={e => e.stopPropagation()}>
        <AvailabilityLinks rec={rec} country={country} category={listCategory} />
      </div>

      {/* Actions — labeled on desktop, icons on mobile */}
      <div className="flex items-center gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
        <button
          onClick={() => onDone(rec.id)}
          title={rec.status === 'completed' ? 'Undo — move back to inbox' : `${CATEGORY_DONE[listCategory].verb} — saves it to your library`}
          className={cn('flex items-center gap-1 h-7 px-2.5 rounded-full border text-[11px] font-bold transition-all hover:-translate-y-0.5',
            rec.status === 'completed'
              ? 'bg-green-500/15 border-green-500/35 text-green-400'
              : 'bg-green-500/5 border-green-500/20 text-green-400/80 hover:bg-green-500/15 hover:text-green-400')}
        >
          <Check className="w-3 h-3" />
          <span className="hidden lg:inline">{rec.status === 'completed' ? CATEGORY_DONE[listCategory].done : CATEGORY_DONE[listCategory].verb}</span>
        </button>
        <button
          onClick={() => onUpdate(rec.id, { status: isArchived ? 'new' : 'archived' })}
          title={isArchived ? 'Move back to inbox' : 'Archive'}
          className="w-7 h-7 rounded-full flex items-center justify-center text-slate-600 hover:text-white hover:bg-white/10 transition-all"
        >{isArchived ? <RotateCcw className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}</button>
        <button
          onClick={() => onDelete(rec.id)}
          title="Delete"
          className="w-7 h-7 rounded-full flex items-center justify-center text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
        ><Trash2 className="w-3.5 h-3.5" /></button>
      </div>
    </div>
  )
}

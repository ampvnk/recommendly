'use client'
import Image from 'next/image'
import { Check, Trash2, Archive, RotateCcw } from 'lucide-react'
import type { Recommendation, Category } from '@/types'
import { CATEGORY_CONFIG } from '@/types'
import { CATEGORY_ICON, CATEGORY_DONE } from '@/lib/categories'
import StarRating from '@/components/ui/StarRating'
import Avatar from '@/components/ui/Avatar'
import type { RecommenderProfile } from '../DashboardView'
import DoneMark from './DoneMark'
import { cn } from '@/lib/utils'

// ── Recommendation row (list view) ──────────────────────────────
export default function RecRow({ rec, listCategory, onUpdate, onDelete, onDone, selected, onSelect, selectMode, groupCount = 1, recommenders = {} }: {
  rec: Recommendation; listCategory: Category
  onUpdate: (id: string, patch: Partial<Recommendation>) => void
  onDelete: (id: string) => void
  onDone: (id: string) => void
  selected: boolean
  onSelect: (id: string) => void
  selectMode: boolean
  groupCount?: number
  recommenders?: Record<string, RecommenderProfile>
}) {
  const from = rec.recommender_id ? recommenders[rec.recommender_id] : undefined
  const meta = rec.item_metadata
  const isArchived = rec.status === 'archived'
  const Icon = CATEGORY_ICON[listCategory]

  const accent = CATEGORY_CONFIG[listCategory].color
  const isDone = rec.status === 'completed'
  const doneCfg = CATEGORY_DONE[listCategory]

  return (
    <div
      className={cn(
        'relative flex items-center gap-3 px-3 py-3 rounded-xl backdrop-blur-xl border-2 transition-all group overflow-hidden hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/30',
        selected ? 'border-blue-500/60 bg-blue-500/8' : 'border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.07]',
        selectMode && 'cursor-pointer',
        isArchived && 'opacity-70'
      )}
      onClick={selectMode ? () => onSelect(rec.id) : undefined}
    >
      {selectMode && (
        <button onClick={e => { e.stopPropagation(); onSelect(rec.id) }}
          className={cn('w-5 h-5 rounded-md flex items-center justify-center border-2 flex-shrink-0 transition-all',
            selected ? 'bg-blue-600 border-blue-500' : 'bg-black/60 border-white/30 hover:border-white/60'
          )}>
          {selected && <Check className="w-3 h-3 text-white" />}
        </button>
      )}

      {/* Thumb */}
      {listCategory === 'places' ? (
        <div className="w-11 h-11 rounded-xl border-2 flex-shrink-0 flex items-center justify-center"
          style={{ background: `${accent}1a`, borderColor: `${accent}40` }}>
          <Icon className="w-5 h-5" style={{ color: accent }} />
        </div>
      ) : (
        <div className="w-11 h-16 rounded-lg bg-black/50 border border-white/10 flex-shrink-0 overflow-hidden shadow-md">
          {meta?.poster_url
            ? <Image src={meta.poster_url} alt={rec.item_title} width={44} height={64} className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center" style={{ background: `${accent}18` }}>
                <Icon className="w-[18px] h-[18px]" style={{ color: accent }} />
              </div>
          }
        </div>
      )}

      {/* Title + who sent it + why */}
      <div className="flex-1 min-w-0">
        <p className="text-[15px] font-black text-white truncate leading-tight">
          {rec.item_title}
          {groupCount > 1 && (
            <span className="ml-2 text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 align-middle">
              {groupCount}×
            </span>
          )}
        </p>

        <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-500 min-w-0">
          {(meta?.author || meta?.artist || (listCategory === 'places' ? meta?.description : meta?.year)) && (
            <>
              <span className="truncate max-w-[40%]">{meta?.author || meta?.artist || (listCategory === 'places' ? meta?.description : meta?.year)}</span>
              <span className="text-slate-700 flex-shrink-0">·</span>
            </>
          )}
          {from ? (
            <a href={`/u/${from.username}`} target="_blank" rel="noopener noreferrer"
              onClick={e => e.stopPropagation()}
              title={`@${from.username} — verified account`}
              className="flex items-center gap-1.5 min-w-0 text-blue-400 hover:text-blue-300 font-bold transition-colors">
              <span className="w-[18px] h-[18px] rounded-full overflow-hidden flex-shrink-0 border border-white/20">
                <Avatar src={from.avatar_url} seed={from.username} size={18} className="w-full h-full object-cover" />
              </span>
              <span className="truncate">{from.display_name || from.username}</span>
            </a>
          ) : rec.recommender_name ? (
            <span className="flex items-center gap-1.5 min-w-0 text-slate-400 font-semibold">
              <span className="w-[18px] h-[18px] rounded-full overflow-hidden flex-shrink-0 border border-white/15 opacity-80">
                <Avatar seed={rec.recommender_name} size={18} className="w-full h-full object-cover" />
              </span>
              <span className="truncate">{rec.recommender_name}</span>
            </span>
          ) : (
            <span className="text-slate-600">Anonymous</span>
          )}
        </div>

        {rec.recommender_note && (
          <p className="hidden md:block text-xs text-slate-400 italic truncate mt-1">
            &ldquo;{rec.recommender_note}&rdquo;
          </p>
        )}
      </div>

      {/* Stars */}
      <div className="hidden sm:block flex-shrink-0" onClick={e => e.stopPropagation()}>
        <StarRating value={rec.rating} onChange={v => onUpdate(rec.id, { rating: v })} accent={accent} />
      </div>

      {/* Actions — labeled on desktop, icons on mobile */}
      <div className="flex items-center gap-1.5 flex-shrink-0" onClick={e => e.stopPropagation()}>
        <button
          onClick={() => onDone(rec.id)}
          title={isDone ? 'Undo — move back to inbox' : `${doneCfg.verb} — saves it to your library`}
          className={cn('group/done flex items-center gap-1.5 h-8 px-3 rounded-lg border text-xs font-bold transition-all hover:-translate-y-0.5',
            isDone
              ? 'bg-green-500/25 border-green-500/50 text-green-300'
              : 'bg-white/5 border-white/12 text-slate-300 hover:bg-white/10 hover:border-white/25 hover:text-white')}
        >
          <DoneMark done={isDone} className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">{isDone ? doneCfg.done : doneCfg.verb}</span>
        </button>
        <button
          onClick={() => onUpdate(rec.id, { status: isArchived ? 'new' : 'archived' })}
          title={isArchived ? 'Move back to inbox' : 'Archive'}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/15 transition-all"
        >{isArchived ? <RotateCcw className="w-4 h-4" /> : <Archive className="w-4 h-4" />}</button>
        <button
          onClick={() => onDelete(rec.id)}
          title="Delete"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/25 transition-all"
        ><Trash2 className="w-4 h-4" /></button>
      </div>
    </div>
  )
}

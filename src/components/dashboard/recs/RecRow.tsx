'use client'
import Image from 'next/image'
import { Check, Trash2, Archive, RotateCcw } from 'lucide-react'
import type { Recommendation, Category } from '@/types'
import { CATEGORY_NOUN, CATEGORY_DONE } from '@/lib/categories'
import ScoreRating from '@/components/ui/ScoreRating'
import { CategoryIconTile } from '@/components/ui/CategoryBadge'
import type { RecommenderProfile } from '../DashboardView'
import DoneMark from './DoneMark'
import { cn } from '@/lib/utils'

/**
 * One recommendation as a row of the inbox, in the anatomy of Návrh B:
 * a cobalt dot while it is new, the poster, the title, the note in the
 * sender's own words, and one line of metadata in mono. Rows sit inside a
 * single card and are separated by hairlines, not floated as cards of their
 * own. Seen rows go quiet rather than disappearing.
 */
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
  const isDone = rec.status === 'completed'
  const isNew = rec.status === 'new'
  const doneCfg = CATEGORY_DONE[listCategory]
  const noun = CATEGORY_NOUN[listCategory]

  const sender = from ? (from.display_name || from.username) : rec.recommender_name
  const byline = meta?.author || meta?.artist || (listCategory === 'places' ? meta?.description : null)
  const metaLine = [
    noun,
    meta?.year,
    byline,
    sender ? `from ${sender}` : 'anonymous',
  ].filter(Boolean)

  return (
    <div
      className={cn(
        'relative flex items-center gap-3.5 px-4 py-3.5 border-b border-line last:border-b-0 transition-colors group',
        selected ? 'bg-brand-wash' : 'hover:bg-paper/60',
        selectMode && 'cursor-pointer',
      )}
      onClick={selectMode ? () => onSelect(rec.id) : undefined}
    >
      {selectMode ? (
        <button onClick={e => { e.stopPropagation(); onSelect(rec.id) }}
          aria-label={selected ? 'Deselect' : 'Select'}
          className={cn('w-5 h-5 rounded-md flex items-center justify-center border flex-shrink-0 transition-colors',
            selected ? 'bg-brand border-transparent' : 'bg-surface border-line-firm hover:border-ink-3'
          )}>
          {selected && <Check className="w-3 h-3" strokeWidth={3} />}
        </button>
      ) : (
        <span aria-label={isNew ? 'New' : undefined}
          className={cn('w-2 h-2 rounded-full flex-shrink-0', isNew ? 'bg-brand' : 'bg-transparent')} />
      )}

      {/* Poster, or the category's tile when there is nothing to show */}
      {listCategory !== 'places' && meta?.poster_url ? (
        <div className={cn('w-11 h-16 rounded-lg bg-sunken flex-shrink-0 overflow-hidden', !isNew && 'opacity-80')}>
          <Image src={meta.poster_url} alt={rec.item_title} width={44} height={64} className="w-full h-full object-cover" />
        </div>
      ) : (
        <CategoryIconTile category={listCategory} size={44} />
      )}

      <div className="flex-1 min-w-0 flex flex-col gap-[3px]">
        <p className={cn('text-base font-semibold truncate leading-snug', isNew ? 'text-ink' : 'text-ink-2')}>
          {rec.item_title}
          {groupCount > 1 && (
            <span className="ml-2 font-mono text-xs font-normal text-ink-3 align-middle">×{groupCount}</span>
          )}
        </p>
        {rec.recommender_note && (
          <p className="text-sm text-ink-2 truncate">{rec.recommender_note}</p>
        )}
        <p className="font-mono text-xs text-ink-3 truncate">
          {from ? (
            <>
              {metaLine.slice(0, -1).join(' · ')}{metaLine.length > 1 && ' · '}
              <a href={`/u/${from.username}`} target="_blank" rel="noopener noreferrer"
                onClick={e => e.stopPropagation()}
                title={`@${from.username} · verified account`}
                className="text-ink-2 underline decoration-line-firm underline-offset-2 hover:text-ink hover:decoration-current">
                from {sender}
              </a>
            </>
          ) : metaLine.join(' · ')}
        </p>
      </div>

      <div className="hidden sm:block flex-shrink-0" onClick={e => e.stopPropagation()}>
        <ScoreRating value={rec.rating} onChange={v => onUpdate(rec.id, { rating: v })} />
      </div>

      {/* Actions: labelled on wide screens, icons on a phone */}
      <div className="flex items-center gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
        <button
          onClick={() => onDone(rec.id)}
          title={isDone ? 'Undo, move back to inbox' : `${doneCfg.verb}, saves it to your library`}
          className={cn('group/done flex items-center gap-1.5 h-9 px-3 rounded-ui border text-[13px] font-semibold transition-colors',
            isDone
              ? 'border-success/40 text-success bg-success/10'
              : 'border-line-firm text-ink hover:border-ink')}
        >
          <DoneMark done={isDone} className="w-4 h-4" />
          <span className="hidden lg:inline">{isDone ? doneCfg.done : doneCfg.verb}</span>
        </button>
        <button
          onClick={() => onUpdate(rec.id, { status: isArchived ? 'new' : 'archived' })}
          title={isArchived ? 'Move back to inbox' : 'Archive'}
          aria-label={isArchived ? 'Move back to inbox' : 'Archive'}
          className="w-9 h-9 rounded-ui flex items-center justify-center text-ink-3 hover:text-ink hover:bg-sunken transition-colors"
        >{isArchived ? <RotateCcw className="w-4 h-4" /> : <Archive className="w-4 h-4" />}</button>
        <button
          onClick={() => onDelete(rec.id)}
          title="Delete"
          aria-label="Delete"
          className="w-9 h-9 rounded-ui flex items-center justify-center text-ink-3 hover:text-danger hover:bg-danger/10 transition-colors"
        ><Trash2 className="w-4 h-4" /></button>
      </div>
    </div>
  )
}

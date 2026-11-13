'use client'
import { useState } from 'react'
import Image from 'next/image'
import { Check, Trash2, PenLine, Archive, RotateCcw } from 'lucide-react'
import type { Recommendation, Category } from '@/types'
import { CATEGORY_NOUN, CATEGORY_DONE } from '@/lib/categories'
import { CategoryIconTile } from '@/components/ui/CategoryBadge'
import ScoreRating from '@/components/ui/ScoreRating'
import DoneMark from './DoneMark'
import { cn, desktopAutoFocus } from '@/lib/utils'
import Avatar from '@/components/ui/Avatar'
import type { RecommenderProfile } from '../DashboardView'

// ── Personal note inline editor ──────────────────────────────────
function PersonalNote({ value, onSave }: { value: string | null; onSave: (note: string) => void }) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(value ?? '')

  if (!open && !value) return (
    <button onClick={() => setOpen(true)} className="flex items-center gap-1 text-[11px] text-ink-3 hover:text-ink-2 transition-colors">
      <PenLine className="w-3 h-3" /> Add note
    </button>
  )

  if (!open && value) return (
    <div className="flex items-start gap-1.5 group/note">
      <PenLine className="w-3.5 h-3.5 text-ink-3 mt-0.5 flex-shrink-0" />
      <p className="text-sm text-ink-2 flex-1 leading-relaxed">{value}</p>
      <button onClick={() => { setDraft(value); setOpen(true) }} className="opacity-0 group-hover/note:opacity-100 transition-opacity text-ink-3 hover:text-ink-2">
        <PenLine className="w-3 h-3" />
      </button>
    </div>
  )

  return (
    <div className="flex flex-col gap-1.5">
      <textarea
        rows={2}
        value={draft}
        onChange={e => setDraft(e.target.value)}
        placeholder="Your note after watching..."
        ref={desktopAutoFocus}
        className="w-full px-2.5 py-1.5 text-xs resize-none rounded-ui bg-surface border border-line-firm text-ink placeholder-ink-3 outline-none transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_var(--brand-wash)]"
      />
      <div className="flex gap-1.5">
        <button onClick={() => { onSave(draft); setOpen(false) }}
          className="h-8 px-3 rounded-ui bg-brand hover:brightness-110 text-white text-xs font-semibold transition-[filter]">
          Save
        </button>
        <button onClick={() => setOpen(false)}
          className="h-8 px-3 rounded-ui border border-line-firm text-ink text-xs font-semibold hover:border-ink transition-colors">
          Cancel
        </button>
        {value && (
          <button onClick={() => { onSave(''); setOpen(false) }}
            className="h-8 px-2 text-danger text-xs font-semibold underline underline-offset-2">
            Remove
          </button>
        )}
      </div>
    </div>
  )
}

// ── Recommendation card ──────────────────────────────────────────
// The same anatomy as the inbox row, given room: poster, title, the note in
// the sender's words, one mono line of metadata. A surface with a hairline;
// no category wash, no lift on hover.
export default function RecCard({ rec, listCategory, onUpdate, onDelete, onDone, selected, onSelect, selectMode, groupCount = 1, groupNotes = [], recommenders = {} }: {
  rec: Recommendation; listCategory: Category
  onUpdate: (id: string, patch: Partial<Recommendation>) => void
  onDelete: (id: string) => void
  onDone: (id: string) => void
  selected: boolean
  onSelect: (id: string) => void
  selectMode: boolean
  groupCount?: number
  groupNotes?: { name: string | null; note: string }[]
  recommenders?: Record<string, RecommenderProfile>
}) {
  const meta = rec.item_metadata
  const isArchived = rec.status === 'archived'
  const isDone = rec.status === 'completed'
  const isNew = rec.status === 'new'
  const doneCfg = CATEGORY_DONE[listCategory]
  const from = rec.recommender_id ? recommenders[rec.recommender_id] : undefined
  const noun = CATEGORY_NOUN[listCategory]

  const notes = groupNotes.length > 0
    ? groupNotes
    : rec.recommender_note ? [{ name: rec.recommender_name, note: rec.recommender_note }] : []
  const detail = [noun, meta?.year, meta?.author || meta?.artist,
    listCategory === 'places' ? meta?.description : null].filter(Boolean).join(' · ')

  return (
    <div
      className={cn(
        'relative group rounded-card border flex flex-col overflow-hidden bg-surface transition-colors',
        selected ? 'border-brand bg-brand-wash' : 'border-line hover:border-line-firm',
        selectMode && 'cursor-pointer',
      )}
      onClick={selectMode ? () => onSelect(rec.id) : undefined}
    >
      <div className="relative p-4 flex flex-col gap-3 flex-1">

        {/* Select checkbox */}
        <div className={cn(
          'absolute top-3 right-3 z-20 transition-opacity',
          selectMode ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
        )}>
          <button onClick={e => { e.stopPropagation(); onSelect(rec.id) }}
            aria-label={selected ? 'Deselect' : 'Select'}
            className={cn('w-5 h-5 rounded-md flex items-center justify-center border transition-colors',
              selected ? 'bg-brand border-transparent' : 'bg-surface border-line-firm hover:border-ink-3'
            )}>
            {selected && <Check className="w-3 h-3" strokeWidth={3} />}
          </button>
        </div>

        <div className="flex gap-3.5">
          {listCategory !== 'places' && meta?.poster_url ? (
            <div className="w-16 h-[92px] rounded-lg bg-sunken flex-shrink-0 overflow-hidden">
              <Image src={meta.poster_url} alt={rec.item_title} width={64} height={92} className="w-full h-full object-cover" />
            </div>
          ) : (
            <CategoryIconTile category={listCategory} size={64} />
          )}
          <div className="flex-1 min-w-0 flex flex-col pr-6">
            <div className="flex items-start gap-2">
              {isNew && <span aria-label="New" className="w-2 h-2 mt-2 rounded-full bg-brand flex-shrink-0" />}
              <h4 className={cn('font-semibold text-base leading-snug line-clamp-2', isNew ? 'text-ink' : 'text-ink-2')}>{rec.item_title}</h4>
            </div>
            <p className="font-mono text-xs text-ink-3 mt-1 truncate">{detail}</p>
            {groupCount > 1 && (
              <p className="font-mono text-xs text-ink-2 mt-1">recommended {groupCount}×</p>
            )}
            <div className="mt-auto pt-2" onClick={e => e.stopPropagation()}>
              <ScoreRating value={rec.rating} onChange={v => onUpdate(rec.id, { rating: v })} />
            </div>
          </div>
        </div>

        {/* Why they recommended it: the most valuable part of the card */}
        {notes.map((n, i) => (
          <div key={i} className="rounded-ui px-3.5 py-2.5 bg-paper">
            <p className="text-[15px] text-ink leading-[22px]">{n.note}</p>
            {groupCount > 1 && n.name && (
              <p className="font-mono text-xs text-ink-3 mt-1">{n.name}</p>
            )}
          </div>
        ))}

        <div onClick={e => e.stopPropagation()}>
          <PersonalNote
            value={rec.user_note ?? null}
            onSave={note => onUpdate(rec.id, { user_note: note || null })}
          />
        </div>

        <div className="flex items-center gap-1.5 mt-auto pt-1" onClick={e => e.stopPropagation()}>
          <button
            onClick={() => onDone(rec.id)}
            title={isDone ? 'Undo, move back to inbox' : `${doneCfg.verb}, saves it to your library`}
            className={cn(
              'group/done flex items-center gap-1.5 h-9 px-3.5 rounded-ui border text-[13px] font-semibold transition-colors',
              isDone ? 'border-success/40 text-success bg-success/10' : 'border-ink text-ink hover:bg-sunken'
            )}
          >
            <DoneMark done={isDone} className="w-4 h-4" />
            {isDone ? doneCfg.done : doneCfg.verb}
          </button>
          <button
            onClick={() => onUpdate(rec.id, { status: isArchived ? 'new' : 'archived' })}
            title={isArchived ? 'Move back to inbox' : 'Tuck away without marking it done'}
            className="flex items-center gap-1.5 h-9 px-3 rounded-ui text-ink-2 text-[13px] font-semibold transition-colors hover:text-ink hover:bg-sunken"
          >
            {isArchived ? <><RotateCcw className="w-4 h-4" /> Restore</> : <><Archive className="w-4 h-4" /> Archive</>}
          </button>
          <button
            onClick={() => onDelete(rec.id)}
            title="Delete"
            aria-label="Delete"
            className="ml-auto w-9 h-9 rounded-ui flex items-center justify-center text-ink-3 hover:text-danger hover:bg-danger/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Who sent it */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-t border-line">
        {from ? (
          <a href={`/u/${from.username}`} target="_blank" rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            title={`@${from.username} · verified account`}
            className="flex items-center gap-2 min-w-0 group/from">
            <span className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0 border border-line">
              <Avatar src={from.avatar_url} seed={from.username} size={24} className="w-full h-full object-cover" />
            </span>
            <span className="font-mono text-xs text-ink truncate underline decoration-line-firm underline-offset-2 group-hover/from:decoration-current">
              from {from.display_name || from.username}
            </span>
            <span className="font-mono text-[11px] text-ink-3 flex-shrink-0">verified</span>
          </a>
        ) : rec.recommender_name ? (
          <>
            <span className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0 border border-line">
              <Avatar seed={rec.recommender_name} size={24} className="w-full h-full object-cover" />
            </span>
            <span className="font-mono text-xs text-ink-2 truncate">from {rec.recommender_name}</span>
          </>
        ) : (
          <span className="font-mono text-xs text-ink-3">anonymous</span>
        )}
      </div>
    </div>
  )
}

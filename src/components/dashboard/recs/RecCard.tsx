'use client'
import { useState } from 'react'
import Image from 'next/image'
import { Check, Quote, Trash2, PenLine, Users, Archive, RotateCcw } from 'lucide-react'
import type { Recommendation, Category } from '@/types'
import { CATEGORY_CONFIG } from '@/types'
import { CATEGORY_ICON, CATEGORY_DONE } from '@/lib/categories'
import StarRating from '@/components/ui/StarRating'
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
      <p className="text-[13px] text-ink-2 italic flex-1 leading-relaxed">&ldquo;{value}&rdquo;</p>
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
          className="px-2.5 py-1 rounded-lg bg-blue-600/80 hover:bg-blue-500 text-white text-[11px] font-medium transition-colors">
          Save
        </button>
        <button onClick={() => setOpen(false)}
          className="px-2.5 py-1 rounded-lg bg-sunken hover:bg-sunken text-ink-2 text-[11px] transition-colors">
          Cancel
        </button>
        {value && (
          <button onClick={() => { onSave(''); setOpen(false) }}
            className="px-2.5 py-1 rounded-lg text-red-700/60 hover:text-red-700 text-[11px] transition-colors">
            Remove
          </button>
        )}
      </div>
    </div>
  )
}

// ── Recommendation card ──────────────────────────────────────────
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
  const Icon = CATEGORY_ICON[listCategory]
  const doneCfg = CATEGORY_DONE[listCategory]
  const from = rec.recommender_id ? recommenders[rec.recommender_id] : undefined

  const accent = CATEGORY_CONFIG[listCategory].color
  const notes = groupNotes.length > 0
    ? groupNotes
    : rec.recommender_note ? [{ name: rec.recommender_name, note: rec.recommender_note }] : []

  return (
    <div
      className={cn(
        'relative group rounded-2xl border-2  flex flex-col overflow-hidden shadow-card  transition-all duration-300 hover:-translate-y-1 hover:shadow-card hover:',
        selected ? 'border-blue-500/60 bg-blue-500/8' : 'border-line bg-sunken hover:border-line-firm',
        selectMode && 'cursor-pointer',
        isArchived && 'opacity-70'
      )}
      onClick={selectMode ? () => onSelect(rec.id) : undefined}
    >
      {/* Category wash — subtle, lights up on hover */}
      <span aria-hidden className="absolute inset-x-0 top-0 h-24 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{ background: `linear-gradient(180deg, color-mix(in srgb, ${accent} 8%, transparent), transparent)` }} />

      <div className="relative p-4 flex flex-col gap-3 flex-1">

        {/* Select checkbox */}
        <div className={cn(
          'absolute top-3 left-3 z-20 transition-opacity',
          selectMode ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        )}>
          <button onClick={e => { e.stopPropagation(); onSelect(rec.id) }}
            className={cn('w-5 h-5 rounded-md flex items-center justify-center border-2 transition-all',
              selected ? 'bg-blue-600 border-blue-500' : 'bg-sunken border-line-firm hover:border-line'
            )}>
            {selected && <Check className="w-3 h-3 text-ink" />}
          </button>
        </div>

        {/* Multiple people recommended this — the strongest signal there is */}
        {groupCount > 1 && (
          <div className="flex">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-black bg-amber-500/20 border border-amber-500/40 text-amber-700">
              <Users className="w-3.5 h-3.5" /> {groupCount}× recommended
            </span>
          </div>
        )}

        {/* Poster + title + rating */}
        <div className="flex gap-3.5">
          {listCategory === 'places' ? (
            <div className="w-16 h-16 rounded-xl border-2 flex-shrink-0 flex items-center justify-center"
              style={{ background: `color-mix(in srgb, ${accent} 10%, transparent)`, borderColor: `color-mix(in srgb, ${accent} 25%, transparent)` }}>
              <Icon className="w-7 h-7" style={{ color: accent }} />
            </div>
          ) : (
            <div className="w-16 h-[92px] rounded-xl bg-sunken border border-line flex-shrink-0 overflow-hidden shadow-card">
              {meta?.poster_url
                ? <Image src={meta.poster_url} alt={rec.item_title} width={64} height={92} className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center" style={{ background: `color-mix(in srgb, ${accent} 9%, transparent)` }}>
                    <Icon className="w-6 h-6" style={{ color: accent }} />
                  </div>
              }
            </div>
          )}
          <div className="flex-1 min-w-0 flex flex-col">
            <h4 className="font-black text-[15px] leading-tight text-ink line-clamp-2">{rec.item_title}</h4>
            <p className="text-xs text-ink-2 mt-1 truncate">
              {[meta?.year, meta?.author || meta?.artist, listCategory === 'places' ? meta?.description : null]
                .filter(Boolean).join(' · ') || CATEGORY_CONFIG[listCategory].label}
            </p>
            <div className="mt-auto pt-2" onClick={e => e.stopPropagation()}>
              <StarRating value={rec.rating} onChange={v => onUpdate(rec.id, { rating: v })} accent={accent} />
            </div>
          </div>
        </div>

        {/* Why they recommended it — the most valuable part of the card */}
        {notes.map((n, i) => (
          <div key={i} className="relative rounded-xl px-3.5 py-2.5 bg-sunken border border-line">
            <Quote aria-hidden className="absolute top-2 right-2.5 w-4 h-4 opacity-20" style={{ color: accent }} />
            <p className="text-[13px] text-ink italic leading-relaxed pr-5">{n.note}</p>
            {groupCount > 1 && n.name && (
              <p className="text-[11px] text-ink-3 mt-1 not-italic">{n.name}</p>
            )}
          </div>
        ))}

        {/* Personal note */}
        <div onClick={e => e.stopPropagation()}>
          <PersonalNote
            value={rec.user_note ?? null}
            onSave={note => onUpdate(rec.id, { user_note: note || null })}
          />
        </div>

        {/* ── Actions ── */}
        <div className="flex items-center gap-1.5 mt-auto pt-1" onClick={e => e.stopPropagation()}>
          <button
            onClick={() => onDone(rec.id)}
            title={isDone ? 'Undo, move back to inbox' : `${doneCfg.verb}, saves it to your library`}
            className={cn(
              'group/done flex items-center gap-1.5 h-9 px-3.5 rounded-xl border text-xs font-bold transition-all hover:-translate-y-0.5',
              isDone
                ? 'bg-green-500/25 border-green-500/50 text-green-700'
                : 'bg-sunken border-line text-ink-2 hover:bg-sunken hover:border-line-firm hover:text-ink'
            )}
          >
            <DoneMark done={isDone} className="w-4 h-4" />
            {isDone ? doneCfg.done : doneCfg.verb}
          </button>
          <button
            onClick={() => onUpdate(rec.id, { status: isArchived ? 'new' : 'archived' })}
            title={isArchived ? 'Move back to inbox' : 'Tuck away without marking it done'}
            className="flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-sunken border border-line text-ink-2 text-xs font-bold transition-all hover:text-ink hover:bg-sunken hover:-translate-y-0.5"
          >
            {isArchived ? <><RotateCcw className="w-4 h-4" /> Restore</> : <><Archive className="w-4 h-4" /> Archive</>}
          </button>
          <button
            onClick={() => onDelete(rec.id)}
            title="Delete"
            className="ml-auto w-9 h-9 rounded-xl flex items-center justify-center text-ink-3 hover:text-red-700 hover:bg-red-500/10 border border-transparent hover:border-red-500/25 transition-all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Footer — who sent it, with a face */}
      <div className="relative flex items-center gap-2 px-4 py-2.5 border-t border-line bg-sunken">
        {from ? (
          <a href={`/u/${from.username}`} target="_blank" rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            title={`@${from.username} · verified account`}
            className="flex items-center gap-2 min-w-0 group/from">
            <span className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0 border border-line-firm">
              <Avatar src={from.avatar_url} seed={from.username} size={24} className="w-full h-full object-cover" />
            </span>
            <span className="text-xs font-bold text-blue-700 group-hover/from:text-blue-700 truncate transition-colors">
              {from.display_name || from.username}
            </span>
            <span className="text-[10px] text-ink-3 flex-shrink-0">· verified</span>
          </a>
        ) : rec.recommender_name ? (
          <>
            <span className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0 border border-line opacity-80">
              <Avatar seed={rec.recommender_name} size={24} className="w-full h-full object-cover" />
            </span>
            <span className="text-xs font-semibold text-ink-2 truncate">{rec.recommender_name}</span>
          </>
        ) : (
          <span className="text-xs text-ink-3">Anonymous</span>
        )}
      </div>
    </div>
  )
}

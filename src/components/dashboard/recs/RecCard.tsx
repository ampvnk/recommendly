'use client'
import { useState } from 'react'
import Image from 'next/image'
import { Check, Trash2, PenLine, Users, Archive, RotateCcw } from 'lucide-react'
import type { Recommendation, Category } from '@/types'
import { CATEGORY_CONFIG } from '@/types'
import { CATEGORY_ICON, CATEGORY_DONE } from '@/lib/categories'
import StarRating from '@/components/ui/StarRating'
import AvailabilityLinks from './AvailabilityLinks'
import { cn, desktopAutoFocus } from '@/lib/utils'

// ── Personal note inline editor ──────────────────────────────────
function PersonalNote({ value, onSave }: { value: string | null; onSave: (note: string) => void }) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(value ?? '')

  if (!open && !value) return (
    <button onClick={() => setOpen(true)} className="flex items-center gap-1 text-[11px] text-slate-600 hover:text-slate-400 transition-colors">
      <PenLine className="w-3 h-3" /> Add note
    </button>
  )

  if (!open && value) return (
    <div className="flex items-start gap-1.5 group/note">
      <PenLine className="w-3 h-3 text-slate-600 mt-0.5 flex-shrink-0" />
      <p className="text-xs text-slate-400 italic flex-1 leading-relaxed">"{value}"</p>
      <button onClick={() => { setDraft(value); setOpen(true) }} className="opacity-0 group-hover/note:opacity-100 transition-opacity text-slate-600 hover:text-slate-300">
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
        className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/40 resize-none"
      />
      <div className="flex gap-1.5">
        <button onClick={() => { onSave(draft); setOpen(false) }}
          className="px-2.5 py-1 rounded-lg bg-blue-600/80 hover:bg-blue-500 text-white text-[11px] font-medium transition-colors">
          Save
        </button>
        <button onClick={() => setOpen(false)}
          className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 text-[11px] transition-colors">
          Cancel
        </button>
        {value && (
          <button onClick={() => { onSave(''); setOpen(false) }}
            className="px-2.5 py-1 rounded-lg text-red-400/60 hover:text-red-400 text-[11px] transition-colors">
            Remove
          </button>
        )}
      </div>
    </div>
  )
}

// ── Recommendation card ──────────────────────────────────────────
export default function RecCard({ rec, listCategory, country, onUpdate, onDelete, onDone, selected, onSelect, selectMode, groupCount = 1, groupNotes = [] }: {
  rec: Recommendation; listCategory: Category; country: string
  onUpdate: (id: string, patch: Partial<Recommendation>) => void
  onDelete: (id: string) => void
  onDone: (id: string) => void
  selected: boolean
  onSelect: (id: string) => void
  selectMode: boolean
  groupCount?: number
  groupNotes?: { name: string | null; note: string }[]
}) {
  const meta = rec.item_metadata
  const isArchived = rec.status === 'archived'
  const isDone = rec.status === 'completed'
  const Icon = CATEGORY_ICON[listCategory]
  const doneCfg = CATEGORY_DONE[listCategory]

  return (
    <div
      className={cn(
        'p-4 rounded-2xl bg-white/4 backdrop-blur-xl border flex flex-col gap-3 shadow-md relative group transition-all duration-300 hover:-translate-y-1 hover:bg-white/6 hover:shadow-xl hover:shadow-black/40',
        selected ? 'border-blue-500/50 bg-blue-500/5' : 'border-white/10',
        selectMode && 'cursor-pointer'
      )}
      onClick={selectMode ? () => onSelect(rec.id) : undefined}
    >
      {/* Select checkbox (visible in selectMode or on hover) */}
      <div className={cn(
        'absolute top-2.5 left-2.5 z-10 transition-opacity',
        selectMode ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
      )}>
        <button onClick={e => { e.stopPropagation(); onSelect(rec.id) }}
          className={cn('w-5 h-5 rounded flex items-center justify-center border transition-all',
            selected ? 'bg-blue-600 border-blue-500' : 'bg-black/50 border-white/20 hover:border-white/40'
          )}>
          {selected && <Check className="w-3 h-3 text-white" />}
        </button>
      </div>

      {/* Floating category icon */}
      <div className="absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full bg-[#070c28] border border-white/10 flex items-center justify-center shadow-lg z-10 transition-transform group-hover:scale-110">
        <Icon className={cn('w-3 h-3', CATEGORY_CONFIG[listCategory].textColor)} />
      </div>

      {/* Multiple people recommended this — the strongest signal there is */}
      {groupCount > 1 && (
        <div className="flex">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 border border-amber-500/30 text-amber-300">
            <Users className="w-3 h-3" /> {groupCount}× recommended
          </span>
        </div>
      )}

      {/* Poster + title + actions */}
      <div className="flex gap-3">
        {listCategory === 'places' ? (
          <div className="w-12 h-12 rounded-xl border flex-shrink-0 flex items-center justify-center"
            style={{ background: `${CATEGORY_CONFIG.places.color}14`, borderColor: `${CATEGORY_CONFIG.places.color}30` }}>
            <Icon className="w-5 h-5" style={{ color: CATEGORY_CONFIG.places.color }} />
          </div>
        ) : (
          <div className="w-12 h-[68px] rounded-lg bg-black/50 border border-white/10 flex-shrink-0 overflow-hidden">
            {meta?.poster_url
              ? <Image src={meta.poster_url} alt={rec.item_title} width={48} height={68} className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-slate-700"><Icon className="w-5 h-5" /></div>
            }
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-sm leading-snug text-white pr-3">{rec.item_title}</h4>
          {(meta?.author || meta?.artist) && <p className="text-slate-400 text-xs mt-0.5">{meta.author || meta.artist}</p>}
          {listCategory === 'places'
            ? meta?.description && <p className="text-slate-400 text-xs mt-0.5">{meta.description}</p>
            : meta?.year && <p className="text-slate-600 text-xs">{meta.year}</p>}
        </div>
      </div>

      {/* Star rating */}
      <div onClick={e => e.stopPropagation()}>
        <StarRating value={rec.rating} onChange={v => onUpdate(rec.id, { rating: v })} accent={CATEGORY_CONFIG[listCategory].color} />
      </div>

      {/* Recommender note(s) */}
      {(groupNotes.length > 0
        ? groupNotes
        : rec.recommender_note ? [{ name: rec.recommender_name, note: rec.recommender_note }] : []
      ).map((n, i) => (
        <p key={i} className="text-slate-400 text-xs italic leading-relaxed bg-white/4 rounded-xl px-3 py-2 border border-white/6">
          "{n.note}"{groupCount > 1 && n.name ? <span className="not-italic text-slate-600"> — {n.name}</span> : null}
        </p>
      ))}

      {/* Personal note */}
      <div onClick={e => e.stopPropagation()} className="border-t border-white/6 pt-2">
        <PersonalNote
          value={rec.user_note ?? null}
          onSave={note => onUpdate(rec.id, { user_note: note || null })}
        />
      </div>

      {/* ── Actions — say what they do ── */}
      <div className="flex items-center gap-1.5 mt-auto" onClick={e => e.stopPropagation()}>
        {isDone ? (
          <button
            onClick={() => onDone(rec.id)}
            title="Undo — move back to inbox"
            className="flex items-center gap-1.5 h-8 px-3 rounded-full bg-green-500/15 border border-green-500/35 text-green-400 text-xs font-bold transition-all hover:-translate-y-0.5"
          >
            <Check className="w-3.5 h-3.5" /> {doneCfg.done}
          </button>
        ) : (
          <button
            onClick={() => onDone(rec.id)}
            title={`${doneCfg.verb} — saves it to your library`}
            className="flex items-center gap-1.5 h-8 px-3 rounded-full bg-green-500/10 border border-green-500/25 text-green-400 text-xs font-bold transition-all hover:bg-green-500/20 hover:-translate-y-0.5"
          >
            <Check className="w-3.5 h-3.5" /> {doneCfg.verb}
          </button>
        )}
        <button
          onClick={() => onUpdate(rec.id, { status: isArchived ? 'new' : 'archived' })}
          title={isArchived ? 'Move back to inbox' : 'Tuck away without marking it done'}
          className="flex items-center gap-1.5 h-8 px-3 rounded-full bg-white/5 border border-white/10 text-slate-400 text-xs font-semibold transition-all hover:text-white hover:bg-white/10 hover:-translate-y-0.5"
        >
          {isArchived ? <><RotateCcw className="w-3.5 h-3.5" /> Restore</> : <><Archive className="w-3.5 h-3.5" /> Archive</>}
        </button>
        <button
          onClick={() => onDelete(rec.id)}
          title="Delete"
          className="ml-auto w-8 h-8 rounded-full flex items-center justify-center text-slate-600 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 border-t border-white/6 pt-1">
        <span className="text-[11px] text-slate-600">
          {rec.recommender_name
            ? <><span className="text-slate-500">from </span><span className="text-blue-400">{rec.recommender_name}</span></>
            : <span className="text-slate-700">Anonymous</span>}
        </span>
        <AvailabilityLinks rec={rec} country={country} category={listCategory} />
      </div>
    </div>
  )
}

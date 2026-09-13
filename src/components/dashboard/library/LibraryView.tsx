'use client'
import { useState } from 'react'
import Image from 'next/image'
import { Plus, Trash2, BookMarked, Sparkles } from 'lucide-react'
import type { Category, LibraryItem } from '@/types'
import { CATEGORY_META, CATEGORY_DONE } from '@/lib/categories'
import StarRating from '@/components/ui/StarRating'
import { cn } from '@/lib/utils'

const CATEGORIES: Category[] = ['movies', 'series', 'books', 'music', 'games', 'podcasts', 'places']

function fmtDate(iso: string) {
  return new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' }).format(new Date(iso))
}

export default function LibraryView({ items, onAddClick, onUpdate, onDelete }: {
  items: LibraryItem[]
  onAddClick: () => void
  onUpdate: (id: string, patch: Partial<LibraryItem>) => void
  onDelete: (id: string) => void
}) {
  const [filter, setFilter] = useState<Category | 'all'>('all')

  const filtered = filter === 'all' ? items : items.filter(i => i.category === filter)
  const countBy = (c: Category) => items.filter(i => i.category === c).length

  return (
    <div className="frost-strong rounded-3xl p-4 sm:p-6 shadow-card  flex flex-col gap-4">

      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <div className="flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-amber-700" />
            <h2 className="font-bold text-ink">My library</h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700">{items.length}</span>
          </div>
          <p className="text-ink-3 text-xs mt-0.5">Everything you&rsquo;ve watched, read, played or visited, in one place.</p>
        </div>
        <button
          onClick={onAddClick}
          className="flex items-center gap-1.5 h-9 px-4 text-white text-sm font-semibold rounded-full transition-all hover:-translate-y-0.5 shadow-[0_10px_30px_rgba(59,130,246,0.35)] hover:shadow-[0_14px_36px_rgba(59,130,246,0.45)] bg-brand flex-shrink-0"
        >
          <Plus className="w-4 h-4" /> Add your own
        </button>
      </div>

      {/* Category filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setFilter('all')}
          className={cn('flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-semibold whitespace-nowrap border transition-all flex-shrink-0',
            filter === 'all' ? 'bg-sunken border-line-firm text-ink' : 'bg-sunken border-line text-ink-2 hover:text-ink')}
        >
          All · {items.length}
        </button>
        {CATEGORIES.map(cat => {
          const m = CATEGORY_META[cat]
          const count = countBy(cat)
          if (count === 0) return null
          const active = filter === cat
          return (
            <button key={cat}
              onClick={() => setFilter(active ? 'all' : cat)}
              className={cn('flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-semibold whitespace-nowrap border transition-all flex-shrink-0',
                !active && 'bg-sunken border-line text-ink-2 hover:text-ink')}
              style={active ? { background: `color-mix(in srgb, ${m.accent} 9%, transparent)`, borderColor: `color-mix(in srgb, ${m.accent} 31%, transparent)`, color: m.accent } : undefined}
            >
              <m.Icon className="w-3.5 h-3.5" style={{ color: active ? m.accent : undefined }} />
              {m.label} · {count}
            </button>
          )
        })}
      </div>

      {/* Items */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <div className="w-16 h-16 rounded-2xl bg-sunken border border-line flex items-center justify-center">
            <Sparkles className="w-7 h-7 text-ink-3" />
          </div>
          <div className="text-center">
            <p className="text-ink-2 font-medium">Nothing here yet</p>
            <p className="text-ink-3 text-sm mt-1 max-w-xs">
              Mark a recommendation as watched, read or played, or add your own with the button above.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map(item => {
            const m = CATEGORY_META[item.category]
            const meta = item.item_metadata
            return (
              <div key={item.id}
                className="group p-3.5 rounded-2xl bg-sunken  border border-line flex gap-3 transition-all hover:-translate-y-0.5 hover:bg-sunken">
                {item.category === 'places' || !meta?.poster_url ? (
                  <div className="w-11 h-14 rounded-lg border flex-shrink-0 flex items-center justify-center"
                    style={{ background: `color-mix(in srgb, ${m.accent} 7%, transparent)`, borderColor: `color-mix(in srgb, ${m.accent} 19%, transparent)` }}>
                    <m.Icon className="w-5 h-5" style={{ color: m.accent }} />
                  </div>
                ) : (
                  <div className="w-11 h-14 rounded-lg bg-sunken border border-line flex-shrink-0 overflow-hidden">
                    <Image src={meta.poster_url} alt={item.item_title} width={44} height={56} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <p className="text-sm font-semibold text-ink leading-snug line-clamp-1">{item.item_title}</p>
                  <p className="text-[11px] text-ink-3 line-clamp-1">
                    <span style={{ color: m.accent }} className="font-semibold">{CATEGORY_DONE[item.category].done}</span>
                    {' · '}{fmtDate(item.created_at)}
                    {meta?.author ? ` · ${meta.author}` : meta?.artist ? ` · ${meta.artist}` : meta?.year ? ` · ${meta.year}` : ''}
                  </p>
                  <div onClick={e => e.stopPropagation()}>
                    <StarRating value={item.rating} onChange={v => onUpdate(item.id, { rating: v })} accent={m.accent} />
                  </div>
                </div>
                <button
                  onClick={() => onDelete(item.id)}
                  title="Remove from library"
                  className="self-start w-7 h-7 rounded-full flex items-center justify-center text-ink-3 hover:text-red-700 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

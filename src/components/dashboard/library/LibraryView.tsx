'use client'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Plus, Trash2, BookMarked, Sparkles, X, Eye, EyeOff } from 'lucide-react'
import type { Category, LibraryItem } from '@/types'
import { CATEGORY_META, CATEGORY_DONE } from '@/lib/categories'
import ScoreRating from '@/components/ui/ScoreRating'
import { cn } from '@/lib/utils'

const CATEGORIES: Category[] = ['movies', 'series', 'books', 'music', 'games', 'podcasts', 'places']

function fmtDate(iso: string) {
  return new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' }).format(new Date(iso))
}

/**
 * The library.
 *
 * On a phone it takes the whole screen. A grid of cards, each with a score
 * control and a delete, does not fit in the strip of a dashboard panel on a
 * 375px screen — and the panel it used to sit in scrolled the page behind it
 * while you tried to edit a row. The overlay is CSS-only (`max-sm:fixed`), so
 * there is no breakpoint measured in JavaScript and nothing to get wrong
 * between the server render and the first paint.
 */
export default function LibraryView({ items, onAddClick, onUpdate, onDelete, onClose, isPublic = false, onTogglePublic }: {
  items: LibraryItem[]
  onAddClick: () => void
  onUpdate: (id: string, patch: Partial<LibraryItem>) => void
  onDelete: (id: string) => void
  /** Closes the full-screen sheet. Phone only; the panel has no close on desktop. */
  onClose?: () => void
  /** Whether the library shows on the public profile (migration 027) */
  isPublic?: boolean
  onTogglePublic?: (next: boolean) => void
}) {
  const [filter, setFilter] = useState<Category | 'all'>('all')

  // While the sheet covers the screen the page behind it must not scroll, or a
  // drag that misses a card moves the dashboard instead.
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    if (!mq.matches) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])

  useEffect(() => {
    if (!onClose) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const filtered = filter === 'all' ? items : items.filter(i => i.category === filter)
  const countBy = (c: Category) => items.filter(i => i.category === c).length

  return (
    <div className={cn(
      'frost-strong flex flex-col gap-4 rounded-3xl p-4 sm:p-6',
      // Phone: a full-screen sheet with its own scroll, no card chrome.
      'animate-lib-sheet max-sm:fixed max-sm:inset-0 max-sm:z-60 max-sm:rounded-none',
      'max-sm:border-0 max-sm:overflow-y-auto max-sm:p-4'
    )}>

      {/* Header. Sticky on the phone so the way out stays reachable however far
          down the list you are. */}
      <div className="flex items-center justify-between gap-3 flex-wrap
        max-sm:sticky max-sm:-top-4 max-sm:-mx-4 max-sm:px-4 max-sm:pt-4 max-sm:pb-3 max-sm:-mt-4
        max-sm:bg-surface max-sm:border-b max-sm:border-line max-sm:z-10">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <BookMarked className="w-4 h-4" style={{ color: 'var(--cat-books)' }} />
            <h2 className="font-black text-ink">My library</h2>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full"
              style={{
                background: 'color-mix(in srgb, var(--cat-books) 12%, transparent)',
                color: 'var(--cat-books)',
              }}>{items.length}</span>
          </div>
          <p className="text-ink-3 text-xs mt-0.5 max-sm:hidden">Everything you&rsquo;ve watched, read, played or visited, in one place.</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Same shape as a list's "Recs public": the switch sits on the thing
              it publishes, not three clicks away in settings. */}
          {onTogglePublic && (
            <button
              onClick={() => onTogglePublic(!isPublic)}
              title={isPublic
                ? 'Your library is on your public profile. Click to make it private again.'
                : 'Only you can see your library. Click to show it on your public profile.'}
              className={cn(
                'flex items-center gap-1.5 h-9 px-3 rounded-full border text-[13px] font-bold transition-colors',
                isPublic ? '' : 'bg-surface border-line-firm text-ink-2 hover:text-ink hover:bg-sunken'
              )}
              style={isPublic ? {
                background: 'color-mix(in srgb, var(--cat-music) 12%, transparent)',
                borderColor: 'color-mix(in srgb, var(--cat-music) 40%, transparent)',
                color: 'var(--cat-music)',
              } : undefined}
            >
              {isPublic ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              <span className="max-sm:hidden">{isPublic ? 'Public' : 'Private'}</span>
            </button>
          )}
          <button
            onClick={onAddClick}
            className="flex items-center gap-1.5 h-9 px-4 text-white text-sm font-bold rounded-full bg-brand shadow-lift transition-transform hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" /> <span className="max-sm:hidden">Add your own</span><span className="sm:hidden">Add</span>
          </button>
          {onClose && (
            <button
              onClick={onClose}
              aria-label="Close library"
              className="sm:hidden w-9 h-9 rounded-full flex items-center justify-center border border-line-firm bg-surface text-ink-2 hover:text-ink transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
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
                    <ScoreRating value={item.rating} onChange={v => onUpdate(item.id, { rating: v })} />
                  </div>
                </div>
                <button
                  onClick={() => onDelete(item.id)}
                  title="Remove from library"
                  // Always visible on touch: `hover` only matches on a device
                  // that has one, so `opacity-0 group-hover:opacity-100` left
                  // this button permanently invisible on a phone.
                  className="self-start w-8 h-8 rounded-full flex items-center justify-center text-ink-3 transition-opacity
                    hover:text-[var(--cat-games)] sm:opacity-0 sm:group-hover:opacity-100"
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

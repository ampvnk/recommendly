'use client'
import { useState, useEffect, useRef } from 'react'
import { X, Search, Loader2, PenLine, Check } from 'lucide-react'
import type { Category, ItemMetadata } from '@/types'
import { CATEGORY_META, CATEGORY_DONE } from '@/lib/categories'
import ScoreRating from '@/components/ui/ScoreRating'
import { desktopAutoFocus } from '@/lib/utils'

const CATEGORIES: Category[] = ['movies', 'series', 'books', 'music', 'games', 'podcasts', 'places']

interface Pick { title: string; metadata: ItemMetadata }

export default function AddLibraryModal({ country, onAdd, onClose }: {
  country: string
  onAdd: (item: { category: Category; item_title: string; item_metadata: ItemMetadata | null; rating: number | null }) => Promise<boolean>
  onClose: () => void
}) {
  const [category, setCategory] = useState<Category>('movies')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Pick[]>([])
  const [searching, setSearching] = useState(false)
  const [picked, setPicked] = useState<Pick | null>(null)
  const [rating, setRating] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const meta = CATEGORY_META[category]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    if (!query || query.length < 2 || picked) { setResults([]); setSearching(false); return }
    setSearching(true)
    if (debounce.current) clearTimeout(debounce.current)
    debounce.current = setTimeout(async () => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query)}&category=${category}&country=${country}`,
          { signal: controller.signal }
        )
        const data = await res.json()
        if (!controller.signal.aborted) setResults(data.results ?? [])
      } catch { /* aborted */ } finally {
        if (!controller.signal.aborted) setSearching(false)
      }
    }, 300)
  }, [query, category, country, picked])

  async function handleSave() {
    if (!picked) return
    setSaving(true)
    const ok = await onAdd({
      category,
      item_title: picked.title,
      item_metadata: Object.keys(picked.metadata).length > 0 ? picked.metadata : null,
      rating,
    })
    setSaving(false)
    if (ok) onClose()
  }

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-ink/40 " onClick={onClose}>
      <div
        className="frost-strong rounded-card w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden animate-pop-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Fixed header — stays put while the content scrolls */}
        <div className="shrink-0 px-5 sm:px-6 pt-5 sm:pt-6 pb-4">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-lg font-black text-ink">Add to your library</h2>
            <button onClick={onClose} className="p-1.5 rounded-lg text-ink-3 hover:text-ink hover:bg-sunken transition-colors" aria-label="Close">
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-ink-3">Something you&rsquo;ve already {CATEGORY_DONE[category].done.toLowerCase()}, no recommendation needed.</p>
        </div>

        <div className="overflow-y-auto overflow-x-hidden modal-scroll px-5 sm:px-6 pb-5 sm:pb-6">
          <div className="flex flex-col gap-5">
            {/* Category */}
            <div className="grid grid-cols-4 gap-2">
              {CATEGORIES.map(cat => {
                const m = CATEGORY_META[cat]
                const selectedCat = category === cat
                return (
                  <button key={cat} type="button"
                    onClick={() => { setCategory(cat); setPicked(null); setResults([]) }}
                    className={`group flex flex-col items-center gap-1.5 pt-3 pb-2.5 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 ${
                      selectedCat ? '' : 'bg-sunken border-line hover:bg-sunken'
                    }`}
                    style={selectedCat ? { background: `color-mix(in srgb, ${m.accent} 8%, transparent)`, borderColor: `color-mix(in srgb, ${m.accent} 33%, transparent)` } : undefined}>
                    <m.Icon className="w-4 h-4" style={{ color: selectedCat ? m.accent : 'var(--ink-3)' }} />
                    <span className="text-[10px] font-bold" style={{ color: selectedCat ? m.accent : 'var(--ink-3)' }}>{m.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Search or picked */}
            {picked ? (
              <div className="flex items-center gap-3 p-3 rounded-xl border border-line bg-sunken">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: `color-mix(in srgb, ${meta.accent} 10%, transparent)` }}>
                  <meta.Icon className="w-4 h-4" style={{ color: meta.accent }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-ink text-sm truncate">{picked.title}</p>
                  <p className="text-xs text-ink-3 truncate">
                    {picked.metadata.year ?? ''}{picked.metadata.author ? ` · ${picked.metadata.author}` : ''}{picked.metadata.artist ? ` · ${picked.metadata.artist}` : ''}{picked.metadata.description && category === 'places' ? picked.metadata.description : ''}
                  </p>
                </div>
                <button type="button" onClick={() => { setPicked(null); setQuery('') }}
                  className="text-xs text-ink-2 hover:text-ink px-2 py-1 rounded-lg hover:bg-sunken flex-shrink-0">
                  Change
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-3 pointer-events-none" />
                  <input
                    type="text" value={query} ref={desktopAutoFocus}
                    onChange={e => setQuery(e.target.value)}
                    placeholder={`Search ${meta.label.toLowerCase()}...`}
                    className="w-full h-11 pl-10 pr-9 rounded-ui bg-surface border border-line-firm text-ink placeholder-ink-3
                      outline-none transition-[border-color,box-shadow]
                      focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_var(--brand-wash)]"
                    style={{ caretColor: meta.accent }}
                  />
                  {searching && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-2 animate-spin" />}
                </div>

                {/* In the flow, not floating over it. As a dropdown this was
                    clipped twice — by the modal's overflow-hidden and by the
                    scrolling body — so only its first row was ever visible.
                    Inline, it extends the form and the modal scrolls to it. */}
                {query.trim().length >= 2 && !searching && (
                  <div className="rounded-ui overflow-hidden border border-line bg-surface">
                    {results.map((r, i) => (
                      <button key={i} type="button"
                        onClick={() => { setPicked(r); setResults([]) }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-sunken transition-colors text-left border-b border-line last:border-0">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-ink truncate">{r.title}</p>
                          <p className="text-xs text-ink-3 truncate">
                            {r.metadata.year ?? ''}{r.metadata.author ? ` · ${r.metadata.author}` : ''}{r.metadata.artist ? ` · ${r.metadata.artist}` : ''}{category === 'places' && r.metadata.description ? r.metadata.description : ''}
                          </p>
                        </div>
                      </button>
                    ))}
                    <button type="button"
                      onClick={() => { setPicked({ title: query.trim(), metadata: {} }); setResults([]) }}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 hover:bg-sunken transition-colors text-left ${results.length > 0 ? 'border-t border-line' : ''}`}>
                      <PenLine className="w-3.5 h-3.5 flex-shrink-0" style={{ color: meta.accent }} />
                      <p className="text-sm text-ink truncate">Add &ldquo;{query.trim()}&rdquo;</p>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Rating (optional) */}
            {picked && (
              <div className="flex items-center gap-3">
                <span className="text-sm text-ink-2">Your score</span>
                <ScoreRating value={rating} onChange={setRating} />
                <span className="text-xs text-ink-3">(optional)</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={!picked || saving}
              className="w-full py-3 rounded-2xl font-bold text-ink transition-all hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0 flex items-center justify-center gap-2"
              style={{ background: `linear-gradient(135deg, ${meta.accent}, color-mix(in srgb, ${meta.accent} 60%, transparent))`, boxShadow: `0 12px 32px color-mix(in srgb, ${meta.accent} 19%, transparent)` }}
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="w-4 h-4" /> Add to library</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

'use client'
import { useState, useEffect, useRef } from 'react'
import { X, Search, Loader2, PenLine, Check } from 'lucide-react'
import type { Category, ItemMetadata } from '@/types'
import { CATEGORY_META, CATEGORY_DONE } from '@/lib/categories'
import StarRating from '@/components/ui/StarRating'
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="relative frost-strong rounded-3xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden shadow-2xl shadow-black/50 animate-pop-in"
        onClick={e => e.stopPropagation()}
      >
        <div aria-hidden className="absolute -top-28 left-1/2 -translate-x-1/2 w-72 h-52 rounded-full blur-[90px] pointer-events-none transition-all duration-700"
          style={{ background: meta.accent, opacity: 0.14 }} />

        {/* Fixed header — stays put while the content scrolls */}
        <div className="relative shrink-0 px-5 sm:px-6 pt-5 sm:pt-6 pb-4">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-lg font-bold text-white">Add to your library</h2>
            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/10 transition-colors" aria-label="Close">
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-500">Something you&rsquo;ve already {CATEGORY_DONE[category].done.toLowerCase()} — no recommendation needed.</p>
        </div>

        <div className="relative overflow-y-auto overflow-x-hidden modal-scroll px-5 sm:px-6 pb-5 sm:pb-6">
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
                      selectedCat ? '' : 'bg-white/[0.03] border-white/8 hover:bg-white/[0.06]'
                    }`}
                    style={selectedCat ? { background: `${m.accent}14`, borderColor: `${m.accent}55` } : undefined}>
                    <m.Icon className="w-4 h-4" style={{ color: selectedCat ? m.accent : '#64748b' }} />
                    <span className="text-[10px] font-bold" style={{ color: selectedCat ? m.accent : '#94a3b8' }}>{m.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Search or picked */}
            {picked ? (
              <div className="flex items-center gap-3 p-3 rounded-xl border border-white/10 bg-white/[0.04]">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: `${meta.accent}1a` }}>
                  <meta.Icon className="w-4 h-4" style={{ color: meta.accent }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-white text-sm truncate">{picked.title}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {picked.metadata.year ?? ''}{picked.metadata.author ? ` · ${picked.metadata.author}` : ''}{picked.metadata.artist ? ` · ${picked.metadata.artist}` : ''}{picked.metadata.description && category === 'places' ? picked.metadata.description : ''}
                  </p>
                </div>
                <button type="button" onClick={() => { setPicked(null); setQuery('') }}
                  className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded-lg hover:bg-white/10 flex-shrink-0">
                  Change
                </button>
              </div>
            ) : (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text" value={query} ref={desktopAutoFocus}
                  onChange={e => setQuery(e.target.value)}
                  placeholder={`Search ${meta.label.toLowerCase()}...`}
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-white/25 transition-all"
                  style={{ caretColor: meta.accent }}
                />
                {searching && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 animate-spin" />}

                {query.trim().length >= 2 && !searching && (
                  <div className="absolute top-full left-0 right-0 z-10 mt-1 bg-[#0a1033]/97 backdrop-blur-2xl shadow-2xl shadow-black/60 rounded-xl overflow-hidden border border-white/15 max-h-60 overflow-y-auto">
                    {results.map((r, i) => (
                      <button key={i} type="button"
                        onClick={() => { setPicked(r); setResults([]) }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/10 transition-colors text-left border-b border-white/5 last:border-0">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-white truncate">{r.title}</p>
                          <p className="text-xs text-slate-500 truncate">
                            {r.metadata.year ?? ''}{r.metadata.author ? ` · ${r.metadata.author}` : ''}{r.metadata.artist ? ` · ${r.metadata.artist}` : ''}{category === 'places' && r.metadata.description ? r.metadata.description : ''}
                          </p>
                        </div>
                      </button>
                    ))}
                    <button type="button"
                      onClick={() => { setPicked({ title: query.trim(), metadata: {} }); setResults([]) }}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/10 transition-colors text-left ${results.length > 0 ? 'border-t border-white/10' : ''}`}>
                      <PenLine className="w-3.5 h-3.5 flex-shrink-0" style={{ color: meta.accent }} />
                      <p className="text-sm text-white truncate">Add &ldquo;{query.trim()}&rdquo;</p>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Rating (optional) */}
            {picked && (
              <div className="flex items-center gap-3">
                <span className="text-sm text-slate-400">Your rating</span>
                <StarRating value={rating} onChange={setRating} accent={meta.accent} />
                <span className="text-xs text-slate-600">(optional)</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={!picked || saving}
              className="w-full py-3 rounded-2xl font-bold text-white transition-all hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0 flex items-center justify-center gap-2"
              style={{ background: `linear-gradient(135deg, ${meta.accent}, ${meta.accent}99)`, boxShadow: `0 12px 32px ${meta.accent}30` }}
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="w-4 h-4" /> Add to library</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

'use client'
import { useState, useEffect, useRef } from 'react'
import { Search, Loader2, CheckCircle2, MapPin, PenLine } from 'lucide-react'
import type { Category, ItemMetadata } from '@/types'
import { CATEGORY_CONFIG } from '@/types'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Image from 'next/image'
import { toast } from '@/components/ui/Toaster'

interface SearchResult {
  title: string
  metadata: ItemMetadata
}

export default function RecommendForm({
  listId,
  category,
  ownerCountry,
}: {
  listId: string
  category: Category
  ownerCountry: string
}) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [selected, setSelected] = useState<SearchResult | null>(null)
  const [searching, setSearching] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const searchBoxRef = useRef<HTMLDivElement>(null)
  const cfg = CATEGORY_CONFIG[category]

  // Close the results dropdown on outside click or Escape
  useEffect(() => {
    function onPointerDown(e: MouseEvent) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDismissed(true)
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setDismissed(true)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  useEffect(() => {
    if (!query || query.length < 2 || selected) {
      setResults([])
      setSearching(false)
      return
    }
    setSearching(true) // spinner covers the debounce window so "nothing found" never flashes early
    if (debounce.current) clearTimeout(debounce.current)
    debounce.current = setTimeout(async () => {
      // Cancel any in-flight search so stale responses never overwrite fresh ones
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      setSearching(true)
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query)}&category=${category}&country=${ownerCountry}`,
          { signal: controller.signal }
        )
        const data = await res.json()
        if (!controller.signal.aborted) setResults(data.results ?? [])
      } catch {
        /* aborted or network error — keep current results */
      } finally {
        if (!controller.signal.aborted) setSearching(false)
      }
    }, 300)
  }, [query, category, ownerCountry, selected])

  // Streaming providers load lazily after the user picks a movie/series
  useEffect(() => {
    if (!selected?.metadata.tmdb_id) return
    if (category !== 'movies' && category !== 'series') return
    if (selected.metadata.providers) return
    const tmdbType = category === 'movies' ? 'movie' : 'tv'
    const controller = new AbortController()
    fetch(`/api/providers?type=${tmdbType}&id=${selected.metadata.tmdb_id}&country=${ownerCountry}`,
      { signal: controller.signal })
      .then(r => r.json())
      .then(data => {
        if (controller.signal.aborted) return
        setSelected(prev => prev && prev.metadata.tmdb_id === selected.metadata.tmdb_id
          ? { ...prev, metadata: { ...prev.metadata, providers: data.providers ?? [], providers_link: data.link } }
          : prev)
      })
      .catch(() => { /* providers are a nice-to-have */ })
    return () => controller.abort()
  }, [selected, category, ownerCountry])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selected) return
    setLoading(true)
    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          list_id: listId,
          item_title: selected.title,
          item_metadata: selected.metadata,
          recommender_name: name || null,
          recommender_note: note || null,
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => null)
        toast(data?.error ?? 'Something went wrong. Please try again.', 'error')
        return
      }
      setSubmitted(true)
    } catch {
      toast('Network error — check your connection and try again.', 'error')
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setSubmitted(false)
    setSelected(null)
    setQuery('')
    setResults([])
    // Keep `name` — the same person is recommending again
    setNote('')
    setLoading(false)
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center text-center py-4 gap-5">
        {/* Success */}
        <div>
          <CheckCircle2 className={`w-10 h-10 mx-auto mb-2 ${cfg.textColor}`} />
          <h2 className="text-lg font-semibold text-white">Sent!</h2>
          <p className="text-slate-400 text-sm mt-0.5">Your recommendation was submitted.</p>
        </div>

        <button onClick={reset} className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
          Recommend another →
        </button>

        {/* Divider */}
        <div className="w-full flex items-center gap-3">
          <div className="flex-1 h-px bg-white/8" />
          <span className="text-xs text-slate-600">want your own?</span>
          <div className="flex-1 h-px bg-white/8" />
        </div>

        {/* Upsell */}
        <div className="frost w-full p-4 rounded-2xl flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-md flex items-center justify-center text-white text-xs font-black flex-shrink-0 bg-brand">R</span>
            <p className="text-sm font-semibold text-white">Get your own recommendation inbox</p>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Create lists for movies, books, music & more. Share a link — people recommend without signing up. Just like this.
          </p>
          <a
            href="/auth/register"
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-white text-sm font-semibold rounded-xl transition-all hover:-translate-y-0.5 shadow-[0_10px_30px_rgba(59,130,246,0.35)] bg-brand"
          >
            Create your account →
          </a>
          <a href="/auth/login" className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
            Already have an account? Sign in
          </a>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="relative" ref={searchBoxRef}>
        <label className="text-sm font-medium text-slate-300 block mb-1.5">
          Search for {cfg.label.toLowerCase()}
        </label>

        {selected ? (
          /* ── Selected item ── */
          <div className={`flex items-center gap-3 p-3 rounded-xl border ${cfg.borderColor} ${cfg.bgColor}`}>
            {category === 'places' ? (
              <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: `${cfg.color}1a` }}>
                <MapPin className="w-4 h-4" style={{ color: cfg.color }} />
              </div>
            ) : selected.metadata.poster_url && (
              <Image
                src={selected.metadata.poster_url}
                alt={selected.title}
                width={36} height={48}
                className="rounded object-cover flex-shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-white text-sm truncate">{selected.title}</p>
              <p className="text-xs text-slate-400">
                {category === 'places'
                  ? selected.metadata.description
                  : <>
                      {selected.metadata.year}
                      {selected.metadata.author ? ` · ${selected.metadata.author}` : ''}
                      {selected.metadata.artist ? ` · ${selected.metadata.artist}` : ''}
                    </>}
              </p>
              {/* Providers preview */}
              {selected.metadata.providers && selected.metadata.providers.length > 0 && (
                <div className="flex items-center gap-1 mt-1.5">
                  {selected.metadata.providers.slice(0, 4).map(p => (
                    <Image
                      key={p.provider_id}
                      src={`https://image.tmdb.org/t/p/w45${p.logo_path}`}
                      alt={p.provider_name}
                      width={20} height={20}
                      className="rounded"
                      title={p.provider_name}
                    />
                  ))}
                  {selected.metadata.providers.length > 4 && (
                    <span className="text-xs text-slate-500">+{selected.metadata.providers.length - 4}</span>
                  )}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => { setSelected(null); setQuery('') }}
              className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded-lg hover:bg-white/10 flex-shrink-0"
            >
              Change
            </button>
          </div>
        ) : (
          /* ── Search input ── */
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={e => { setQuery(e.target.value); setDismissed(false) }}
              placeholder={`Title...`}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-all"
              autoComplete="off"
            />
            {searching && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 animate-spin" />
            )}
          </div>
        )}

        {/* ── Dropdown results ── */}
        {!selected && !dismissed && query.trim().length >= 2 && (results.length > 0 || !searching) && (
          <div className="absolute top-full left-0 right-0 z-10 mt-1 bg-[#0a1033]/97 backdrop-blur-2xl shadow-2xl shadow-black/60 rounded-xl overflow-hidden border border-white/15 max-h-72 overflow-y-auto">
            {results.map((r, i) => (
              <button
                key={i}
                type="button"
                onClick={() => { setSelected(r); setResults([]) }}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/10 transition-colors text-left border-b border-white/5 last:border-0"
              >
                {category === 'places' ? (
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: `${cfg.color}1a` }}>
                    <MapPin className="w-4 h-4" style={{ color: cfg.color }} />
                  </div>
                ) : r.metadata.poster_url ? (
                  <Image
                    src={r.metadata.poster_url}
                    alt={r.title}
                    width={28} height={38}
                    className="rounded object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-7 h-9 rounded bg-white/10 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{r.title}</p>
                  <p className="text-xs text-slate-500">
                    {category === 'places'
                      ? r.metadata.description
                      : <>
                          {r.metadata.year}
                          {r.metadata.author ? ` · ${r.metadata.author}` : ''}
                          {r.metadata.artist ? ` · ${r.metadata.artist}` : ''}
                        </>}
                  </p>
                  {r.metadata.providers && r.metadata.providers.length > 0 && (
                    <div className="flex items-center gap-1 mt-1">
                      {r.metadata.providers.slice(0, 3).map(p => (
                        <Image
                          key={p.provider_id}
                          src={`https://image.tmdb.org/t/p/w45${p.logo_path}`}
                          alt={p.provider_name}
                          width={16} height={16}
                          className="rounded"
                          title={p.provider_name}
                        />
                      ))}
                      {r.metadata.providers.length > 3 && (
                        <span className="text-xs text-slate-600">+{r.metadata.providers.length - 3}</span>
                      )}
                    </div>
                  )}
                </div>
              </button>
            ))}

            {/* Free-text entry — the API doesn't know everything */}
            <button
              type="button"
              onClick={() => { setSelected({ title: query.trim(), metadata: {} }); setResults([]) }}
              className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-white/10 transition-colors text-left ${results.length > 0 ? 'border-t border-white/10' : ''}`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border border-dashed ${cfg.borderColor}`}>
                <PenLine className={`w-3.5 h-3.5 ${cfg.textColor}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">Add &ldquo;{query.trim()}&rdquo;</p>
                <p className="text-xs text-slate-500">
                  {results.length === 0
                    ? 'Nothing found — use your own text as the title'
                    : 'Not in the list? Use your own text'}
                </p>
              </div>
            </button>
          </div>
        )}

        {!selected && !dismissed && query.length >= 2 && !searching && results.length === 0 && (
          <div className="absolute top-full left-0 right-0 z-10 mt-1 bg-[#0a1033]/97 backdrop-blur-2xl shadow-2xl shadow-black/60 rounded-xl px-4 py-3 border border-white/15">
            <p className="text-sm text-slate-400">Nothing found. Try a different title.</p>
          </div>
        )}
      </div>

      <Input
        id="name"
        label="Your name (optional)"
        placeholder="e.g. Tom"
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="note" className="text-sm font-medium text-slate-300">Note (optional)</label>
        <textarea
          id="note" rows={2}
          value={note} onChange={e => setNote(e.target.value)}
          placeholder="Why do you recommend it?"
          className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-all resize-none"
        />
      </div>
      <Button type="submit" loading={loading} disabled={!selected} size="lg" className="w-full mt-1">
        Send recommendation
      </Button>
    </form>
  )
}

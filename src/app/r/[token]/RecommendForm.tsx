'use client'
import { useState, useEffect, useRef } from 'react'
import { Search, Loader2, CheckCircle2, MapPin, PenLine, Send } from 'lucide-react'
import type { Category, ItemMetadata } from '@/types'
import { CATEGORY_CONFIG } from '@/types'
import Image from 'next/image'
import Avatar from '@/components/ui/Avatar'
import { toast } from '@/components/ui/Toaster'

interface SearchResult {
  title: string
  metadata: ItemMetadata
}

export default function RecommendForm({
  listId,
  category,
  ownerCountry,
  ownerName = 'them',
  viewer = null,
}: {
  listId: string
  category: Category
  ownerCountry: string
  ownerName?: string
  /** signed-in visitor — their name is used automatically */
  viewer?: { name: string; username: string; avatarUrl: string | null; isOwner: boolean } | null
}) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [selected, setSelected] = useState<SearchResult | null>(null)
  const [searching, setSearching] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [name, setName] = useState(viewer?.name ?? '')
  // signed-in visitors send under their own name unless they opt out
  const [useOwnName, setUseOwnName] = useState(!!viewer)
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
    // Keep `name` / identity — the same person is recommending again
    setNote('')
    setLoading(false)
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center text-center gap-6 py-2">
        {/* Success */}
        <div>
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{ background: `${cfg.color}1a`, border: `1px solid ${cfg.color}44` }}>
            <CheckCircle2 className="w-8 h-8" style={{ color: cfg.color }} />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Sent!</h2>
          <p className="text-slate-400 text-sm mt-1.5 max-w-xs">
            {ownerName} will find it in their inbox — with your note attached.
          </p>
        </div>

        <button onClick={reset}
          className="frost px-5 py-2.5 rounded-xl text-sm font-bold text-slate-200 hover:text-white hover:bg-white/10 transition-all">
          Recommend another →
        </button>

        {/* Divider */}
        <div className="w-full flex items-center gap-3">
          <div className="flex-1 h-px bg-white/8" />
          <span className="text-xs text-slate-600">want your own?</span>
          <div className="flex-1 h-px bg-white/8" />
        </div>

        {/* Upsell */}
        <div className="frost w-full p-5 rounded-2xl flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-black flex-shrink-0 bg-brand">R</span>
            <p className="text-base font-bold text-white">Get your own inbox</p>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Create lists for movies, books, music &amp; more. Share a link — people recommend without signing up. Just like this.
          </p>
          <a
            href="/auth/register"
            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-white text-sm font-bold rounded-xl transition-all hover:-translate-y-0.5 shadow-[0_10px_30px_rgba(59,130,246,0.35)] bg-brand"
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

  const stepDone = 'border-white/10 bg-white/[0.04]'

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">

      {/* ── Step 1 — pick the thing ── */}
      <div className="relative" ref={searchBoxRef}>
        <StepHeader n={1} accent={cfg.color} title={`Pick ${cfg.label.toLowerCase() === 'places' ? 'a place' : `a ${cfg.label.toLowerCase().replace(/s$/, '')}`}`} />

        {selected ? (
          /* ── Selected item — big, confident confirmation ── */
          <div className="flex items-center gap-3 p-3 rounded-xl border-2"
            style={{ borderColor: `${cfg.color}55`, background: `${cfg.color}12` }}>
            {category === 'places' ? (
              <div className="w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: `${cfg.color}22` }}>
                <MapPin className="w-6 h-6" style={{ color: cfg.color }} />
              </div>
            ) : selected.metadata.poster_url ? (
              <Image
                src={selected.metadata.poster_url}
                alt={selected.title}
                width={44} height={62}
                className="rounded-md object-cover flex-shrink-0 shadow-lg"
              />
            ) : (
              <div className="w-11 h-[62px] rounded-md flex items-center justify-center flex-shrink-0"
                style={{ background: `${cfg.color}22` }}>
                <PenLine className="w-5 h-5" style={{ color: cfg.color }} />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-bold text-white text-base leading-snug">{selected.title}</p>
              <p className="text-sm text-slate-400 mt-0.5 truncate">
                {category === 'places'
                  ? selected.metadata.description
                  : <>
                      {selected.metadata.year}
                      {selected.metadata.author ? ` · ${selected.metadata.author}` : ''}
                      {selected.metadata.artist ? ` · ${selected.metadata.artist}` : ''}
                    </>}
              </p>
            </div>
            <button
              type="button"
              onClick={() => { setSelected(null); setQuery('') }}
              className="text-xs font-semibold text-slate-400 hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 transition-all flex-shrink-0"
            >
              Change
            </button>
          </div>
        ) : (
          /* ── Search input — large and obvious ── */
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={e => { setQuery(e.target.value); setDismissed(false) }}
              placeholder={`Start typing a ${cfg.label.toLowerCase().replace(/s$/, '')}…`}
              className="w-full pl-11 pr-11 py-3 rounded-xl bg-white/5 border-2 border-white/10 text-white text-[15px] placeholder-slate-600 focus:outline-none transition-all"
              style={{ caretColor: cfg.color }}
              onFocus={e => (e.currentTarget.style.borderColor = `${cfg.color}66`)}
              onBlur={e => (e.currentTarget.style.borderColor = '')}
              autoComplete="off"
            />
            {searching && (
              <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 animate-spin" />
            )}
          </div>
        )}

        {/* ── Dropdown results ── */}
        {!selected && !dismissed && query.trim().length >= 2 && (results.length > 0 || !searching) && (
          <div className="absolute top-full left-0 right-0 z-20 mt-2 bg-[#0a1033]/98 backdrop-blur-2xl shadow-2xl shadow-black/70 rounded-2xl overflow-hidden border border-white/15 max-h-80 overflow-y-auto modal-scroll">
            {results.map((r, i) => (
              <button
                key={i}
                type="button"
                onClick={() => { setSelected(r); setResults([]) }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 hover:bg-white/10 transition-colors text-left border-b border-white/5 last:border-0"
              >
                {category === 'places' ? (
                  <div className="w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: `${cfg.color}1a` }}>
                    <MapPin className="w-5 h-5" style={{ color: cfg.color }} />
                  </div>
                ) : r.metadata.poster_url ? (
                  <Image
                    src={r.metadata.poster_url}
                    alt={r.title}
                    width={34} height={48}
                    className="rounded object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-10 h-14 rounded-md bg-white/10 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-semibold text-white truncate">{r.title}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {category === 'places'
                      ? r.metadata.description
                      : <>
                          {r.metadata.year}
                          {r.metadata.author ? ` · ${r.metadata.author}` : ''}
                          {r.metadata.artist ? ` · ${r.metadata.artist}` : ''}
                        </>}
                  </p>
                </div>
              </button>
            ))}

            {/* Free-text entry — the API doesn't know everything */}
            <button
              type="button"
              onClick={() => { setSelected({ title: query.trim(), metadata: {} }); setResults([]) }}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 hover:bg-white/10 transition-colors text-left ${results.length > 0 ? 'border-t border-white/10' : ''}`}
            >
              <div className="w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0 border border-dashed"
                style={{ borderColor: `${cfg.color}55` }}>
                <PenLine className="w-4 h-4" style={{ color: cfg.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[15px] font-semibold text-white truncate">Add &ldquo;{query.trim()}&rdquo;</p>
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
          <div className="absolute top-full left-0 right-0 z-20 mt-2 bg-[#0a1033]/98 backdrop-blur-2xl shadow-2xl shadow-black/70 rounded-2xl px-4 py-3.5 border border-white/15">
            <p className="text-sm text-slate-400">Nothing found. Try a different title.</p>
          </div>
        )}
      </div>

      {/* ── Step 2 — who's it from (auto-filled when signed in) ── */}
      <div>
        <StepHeader n={2} accent={cfg.color} title="Who's it from?" hint={viewer && useOwnName ? undefined : 'optional'} />
        {viewer && useOwnName ? (
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl border-2"
            style={{ borderColor: `${cfg.color}44`, background: `${cfg.color}0f` }}>
            <span className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 border border-white/15">
              <Avatar src={viewer.avatarUrl} seed={viewer.username} size={36} className="w-full h-full object-cover" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-bold text-white truncate">{viewer.name}</span>
              <span className="block text-[11px] text-slate-500">
                {viewer.isOwner ? 'This is your own list' : 'Sending as yourself'}
              </span>
            </span>
            <button
              type="button"
              onClick={() => { setUseOwnName(false); setName('') }}
              className="text-[11px] font-semibold text-slate-400 hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition-all flex-shrink-0"
            >
              Not you?
            </button>
          </div>
        ) : (
          <div>
            <input
              id="name"
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Your name — so they know who to thank"
              maxLength={80}
              className={`w-full px-4 py-3 rounded-xl bg-white/5 border-2 text-white text-[15px] placeholder-slate-600 focus:outline-none transition-all ${stepDone}`}
              onFocus={e => (e.currentTarget.style.borderColor = `${cfg.color}66`)}
              onBlur={e => (e.currentTarget.style.borderColor = '')}
              autoComplete="name"
            />
            {viewer && (
              <button type="button"
                onClick={() => { setUseOwnName(true); setName(viewer.name) }}
                className="text-[11px] text-slate-500 hover:text-slate-300 transition-colors mt-1.5">
                ← Send as {viewer.name}
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Step 3 — why ── */}
      <div>
        <StepHeader n={3} accent={cfg.color} title="Why this one?" hint="optional" />
        <textarea
          id="note" rows={2}
          value={note} onChange={e => setNote(e.target.value)}
          placeholder="A line about why they'll love it — this is the part people remember."
          maxLength={500}
          className={`w-full px-4 py-3 rounded-xl bg-white/5 border-2 text-white text-[15px] placeholder-slate-600 focus:outline-none transition-all resize-none ${stepDone}`}
          onFocus={e => (e.currentTarget.style.borderColor = `${cfg.color}66`)}
          onBlur={e => (e.currentTarget.style.borderColor = '')}
        />
      </div>

      {/* ── Submit — big, category-coloured ── */}
      <button
        type="submit"
        disabled={!selected || loading}
        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-white text-[15px] font-black transition-all hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0 disabled:cursor-not-allowed"
        style={{
          background: selected ? `linear-gradient(135deg, ${cfg.color}, ${cfg.color}bb)` : 'rgba(255,255,255,0.06)',
          boxShadow: selected ? `0 14px 36px ${cfg.color}44` : 'none',
        }}
      >
        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-4 h-4" />}
        {loading ? 'Sending…' : `Send to ${ownerName}`}
      </button>
      {!selected && (
        <p className="text-center text-[11px] text-slate-600 -mt-2">Pick something above to send it</p>
      )}
    </form>
  )
}

// ── Numbered step label ──────────────────────────────────────────
function StepHeader({ n, title, hint, accent }: { n: number; title: string; hint?: string; accent: string }) {
  return (
    <div className="flex items-center gap-2 mb-1.5">
      <span className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-black flex-shrink-0"
        style={{ background: `${accent}22`, color: accent }}>
        {n}
      </span>
      <span className="text-[15px] font-bold text-white">{title}</span>
      {hint && <span className="text-[11px] text-slate-600 font-medium">{hint}</span>}
    </div>
  )
}

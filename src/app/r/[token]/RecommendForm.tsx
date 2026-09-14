'use client'
import { useState, useEffect, useRef } from 'react'
import { Search, Loader2, CheckCircle2, MapPin, PenLine, Send } from 'lucide-react'
import type { Category, ItemMetadata } from '@/types'
import { CATEGORY_CONFIG } from '@/types'
import { CATEGORY_META } from '@/lib/categories'
import { InstagramIcon } from '@/components/ui/BrandIcons'
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '@/lib/social'
import Image from 'next/image'
import Avatar from '@/components/ui/Avatar'
import { toast } from '@/components/ui/Toaster'
import Logo from '@/components/ui/Logo'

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
  // What is popular in this shelf right now. A stranger often knows they want
  // to send something and not what; this is the answer in pictures. Loaded
  // after paint and entirely optional — the form works without it.
  const [inspiration, setInspiration] = useState<SearchResult[]>([])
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
  const one = CATEGORY_META[category].one

  useEffect(() => {
    const ctrl = new AbortController()
    fetch(`/api/inspire?category=${category}&country=${encodeURIComponent(ownerCountry)}`, { signal: ctrl.signal })
      .then(r => r.json())
      .then(d => setInspiration(d.picks ?? []))
      .catch(() => { /* a nicety; silence is the right failure */ })
    return () => ctrl.abort()
  }, [category, ownerCountry])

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
      toast('Network error. Check your connection and try again.', 'error')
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
          <div className="w-16 h-16 rounded-ui mx-auto mb-4 flex items-center justify-center"
            style={{ background: `color-mix(in srgb, ${cfg.color} 12%, transparent)`, border: `1px solid color-mix(in srgb, ${cfg.color} 32%, transparent)` }}>
            <CheckCircle2 className="w-8 h-8" style={{ color: cfg.color }} />
          </div>
          <h2 className="text-2xl font-black text-ink tracking-tight">Sent!</h2>
          <p className="text-ink-2 text-sm mt-1.5 max-w-xs">
            {ownerName} will find it in their inbox, with your note attached.
          </p>
        </div>

        <button onClick={reset}
          className="frost px-5 h-10 rounded-ui text-sm font-bold text-ink hover:bg-sunken transition-colors">
          Recommend another →
        </button>

        {/* Divider */}
        <div className="w-full flex items-center gap-3">
          <div className="flex-1 h-px bg-sunken" />
          <span className="text-xs text-ink-3">want your own?</span>
          <div className="flex-1 h-px bg-sunken" />
        </div>

        {/* Upsell */}
        <div className="frost w-full p-5 rounded-card flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            <Logo size={28} />
            <p className="text-base font-bold text-ink">Get your own inbox</p>
          </div>
          <p className="text-xs text-ink-2 leading-relaxed">
            Create lists for movies, books, music &amp; more. Share a link and people recommend without signing up. Just like this.
          </p>
          <a
            href="/auth/register"
            className="w-full h-11 flex items-center justify-center gap-2 text-white text-sm font-bold rounded-ui bg-brand shadow-lift transition-transform hover:-translate-y-0.5"
          >
            Create your account →
          </a>
          <a href="/auth/login" className="text-xs text-ink-3 hover:text-ink-2 transition-colors">
            Already have an account? Sign in
          </a>
        </div>

        {/* The one moment somebody has just had a good experience with the
            product and nothing else is being asked of them. */}
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-3 hover:text-ink transition-colors">
          <InstagramIcon className="w-3.5 h-3.5" /> @{INSTAGRAM_HANDLE}
        </a>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">

      {/* ── Step 1 — pick the thing ── */}
      <div className="relative" ref={searchBoxRef}>
        <StepHeader n={1} accent={cfg.color} title={`Pick a ${one}`} />

        {selected ? (
          /* ── Selected item — big, confident confirmation ── */
          <div className="flex items-center gap-3 p-3 rounded-ui border"
            style={{ borderColor: `color-mix(in srgb, ${cfg.color} 32%, transparent)`, background: `color-mix(in srgb, ${cfg.color} 12%, transparent)` }}>
            {category === 'places' ? (
              <div className="w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: `color-mix(in srgb, ${cfg.color} 13%, transparent)` }}>
                <MapPin className="w-6 h-6" style={{ color: cfg.color }} />
              </div>
            ) : selected.metadata.poster_url ? (
              <Image
                src={selected.metadata.poster_url}
                alt={selected.title}
                width={44} height={62}
                className="rounded-md object-cover flex-shrink-0 shadow-card"
              />
            ) : (
              <div className="w-11 h-[62px] rounded-md flex items-center justify-center flex-shrink-0"
                style={{ background: `color-mix(in srgb, ${cfg.color} 13%, transparent)` }}>
                <PenLine className="w-5 h-5" style={{ color: cfg.color }} />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-bold text-ink text-base leading-snug">{selected.title}</p>
              <p className="text-sm text-ink-2 mt-0.5 truncate">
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
              className="text-xs font-semibold text-ink-2 hover:text-ink px-3 py-2 rounded-lg hover:bg-sunken transition-all flex-shrink-0"
            >
              Change
            </button>
          </div>
        ) : (
          /* ── Search input — large and obvious ── */
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-3" />
            <input
              type="text"
              value={query}
              onChange={e => { setQuery(e.target.value); setDismissed(false) }}
              placeholder={`Start typing a ${one}…`}
              className="w-full h-12 pl-11 pr-11 rounded-ui bg-surface border border-line-firm text-ink text-[15px] placeholder-ink-3 outline-none transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_var(--brand-wash)]"
              style={{ caretColor: cfg.color }}
              onFocus={e => (e.currentTarget.style.borderColor = `color-mix(in srgb, ${cfg.color} 40%, transparent)`)}
              onBlur={e => (e.currentTarget.style.borderColor = '')}
              autoComplete="off"
            />
            {searching && (
              <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-2 animate-spin" />
            )}
          </div>
        )}

        {/* ── Dropdown results ── */}
        {!selected && !dismissed && query.trim().length >= 2 && (results.length > 0 || !searching) && (
          <div className="absolute top-full left-0 right-0 z-20 mt-2 bg-surface shadow-lift rounded-ui overflow-hidden border border-line">
            <div className="max-h-64 overflow-y-auto modal-scroll">
            {results.map((r, i) => (
              <button
                key={i}
                type="button"
                onClick={() => { setSelected(r); setResults([]) }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 hover:bg-sunken transition-colors text-left border-b border-line last:border-0"
              >
                {category === 'places' ? (
                  <div className="w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: `color-mix(in srgb, ${cfg.color} 10%, transparent)` }}>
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
                  <div className="w-10 h-14 rounded-md bg-sunken flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-semibold text-ink truncate">{r.title}</p>
                  <p className="text-xs text-ink-3 truncate">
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
            </div>

            {/* Free-text entry: the API doesn't know everything. Sits outside the
                scroller so a full result list can never push it out of reach. */}
            <button
              type="button"
              onClick={() => { setSelected({ title: query.trim(), metadata: {} }); setResults([]) }}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 hover:bg-sunken transition-colors text-left ${results.length > 0 ? 'border-t border-line bg-sunken' : ''}`}
            >
              <div className="w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0 border border-dashed"
                style={{ borderColor: `color-mix(in srgb, ${cfg.color} 33%, transparent)` }}>
                <PenLine className="w-4 h-4" style={{ color: cfg.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[15px] font-semibold text-ink truncate">Add &ldquo;{query.trim()}&rdquo;</p>
                <p className="text-xs text-ink-3">
                  {results.length === 0
                    ? 'Nothing found. Use your own text as the title'
                    : 'Not in the list? Use your own text'}
                </p>
              </div>
            </button>
          </div>
        )}

        {/* ── Inspiration ──
             Only before anything is typed or picked: the moment somebody knows
             what they are sending, a wall of other titles is in the way. */}
        {!selected && !query.trim() && inspiration.length > 0 && (() => {
          // The artwork is a different shape per shelf and cropping it all to
          // a poster squashes an album into a portrait. Match the source.
          const tile = {
            movies: 'w-[84px] h-[120px]', series: 'w-[84px] h-[120px]', books: 'w-[84px] h-[120px]',
            music: 'w-[96px] h-[96px]', podcasts: 'w-[96px] h-[96px]',
            games: 'w-[132px] h-[76px]', places: 'w-[96px] h-[96px]',
          }[category]
          const wide = { movies: 'w-[84px]', series: 'w-[84px]', books: 'w-[84px]',
            music: 'w-[96px]', podcasts: 'w-[96px]', games: 'w-[132px]', places: 'w-[96px]' }[category]
          return (
          <div className="mt-3">
            <p className="text-[11px] font-black uppercase tracking-widest text-ink-3 mb-2">
              Not sure? Popular right now
            </p>
            <div className="flex gap-2.5 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-none snap-x snap-mandatory">
              {inspiration.map((r, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => { setSelected(r); setResults([]); setQuery('') }}
                  title={r.title}
                  className={`group/pick ${wide} flex-shrink-0 snap-start text-left`}
                >
                  <span className={`block relative ${tile} rounded-ui overflow-hidden border border-line bg-sunken transition-transform group-hover/pick:-translate-y-1`}>
                    {r.metadata.poster_url && (
                      <Image src={r.metadata.poster_url} alt={r.title} fill sizes="140px" className="object-cover" />
                    )}
                  </span>
                  <span className="text-[11px] text-ink-2 leading-tight mt-1.5 line-clamp-2">{r.title}</span>
                </button>
              ))}
            </div>
          </div>
          )
        })()}

      </div>

      {/* ── Step 2 — who's it from (auto-filled when signed in) ── */}
      <div>
        <StepHeader n={2} accent={cfg.color} title="Who's it from?" hint={viewer && useOwnName ? undefined : 'optional'} />
        {viewer && useOwnName ? (
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-ui border"
            style={{ borderColor: `color-mix(in srgb, ${cfg.color} 27%, transparent)`, background: `color-mix(in srgb, ${cfg.color} 6%, transparent)` }}>
            <span className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 border border-line">
              <Avatar src={viewer.avatarUrl} seed={viewer.username} size={36} className="w-full h-full object-cover" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-bold text-ink truncate">{viewer.name}</span>
              <span className="block text-[11px] text-ink-3">
                {viewer.isOwner ? 'This is your own list' : 'Sending as yourself'}
              </span>
            </span>
            <button
              type="button"
              onClick={() => { setUseOwnName(false); setName('') }}
              className="text-[11px] font-semibold text-ink-2 hover:text-ink px-2.5 py-1.5 rounded-lg hover:bg-sunken transition-all flex-shrink-0"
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
              placeholder="Your name, so they know who to thank"
              maxLength={80}
              className="w-full h-12 px-4 rounded-ui bg-surface border border-line-firm text-ink text-[15px] placeholder-ink-3 outline-none transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_var(--brand-wash)]"
              onFocus={e => (e.currentTarget.style.borderColor = `color-mix(in srgb, ${cfg.color} 40%, transparent)`)}
              onBlur={e => (e.currentTarget.style.borderColor = '')}
              autoComplete="name"
            />
            {viewer && (
              <button type="button"
                onClick={() => { setUseOwnName(true); setName(viewer.name) }}
                className="text-[11px] text-ink-3 hover:text-ink-2 transition-colors mt-1.5">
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
          placeholder="A line about why they'll love it. This is the part people remember."
          maxLength={500}
          className="w-full px-4 py-3 resize-none rounded-ui bg-surface border border-line-firm text-ink text-[15px] placeholder-ink-3 outline-none transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_var(--brand-wash)]"
          onFocus={e => (e.currentTarget.style.borderColor = `color-mix(in srgb, ${cfg.color} 40%, transparent)`)}
          onBlur={e => (e.currentTarget.style.borderColor = '')}
        />
      </div>

      {/* ── Submit — big, category-coloured ── */}
      <button
        type="submit"
        disabled={!selected || loading}
        className={`w-full h-12 flex items-center justify-center gap-2 rounded-ui text-[15px] font-black transition-transform ${
          selected
            ? 'bg-brand text-white shadow-lift hover:-translate-y-0.5'
            : 'bg-sunken text-ink-3 border border-line cursor-not-allowed'
        }`}
      >
        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-4 h-4" />}
        {loading ? 'Sending…' : `Send to ${ownerName}`}
      </button>
      {!selected && (
        <p className="text-center text-[11px] text-ink-3 -mt-2">Pick something above to send it</p>
      )}
    </form>
  )
}

// ── Numbered step label ──────────────────────────────────────────
function StepHeader({ n, title, hint, accent }: { n: number; title: string; hint?: string; accent: string }) {
  return (
    <div className="flex items-center gap-2 mb-1.5">
      <span className="w-6 h-6 rounded-md flex items-center justify-center text-[11px] font-black flex-shrink-0"
        style={{ background: `color-mix(in srgb, ${accent} 12%, transparent)`, color: accent }}>
        {n}
      </span>
      <span className="text-[15px] font-bold text-ink">{title}</span>
      {hint && <span className="text-[11px] text-ink-3 font-medium">{hint}</span>}
    </div>
  )
}

'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { X, Link as LinkIcon, MessageSquarePlus, Sparkles, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { generateToken, desktopAutoFocus } from '@/lib/utils'
import { containsProfanity, PROFANITY_MESSAGE } from '@/lib/profanity'
import type { Category } from '@/types'
import { CATEGORY_META } from '@/lib/categories'

const CATEGORIES: Category[] = ['movies', 'series', 'books', 'music', 'games', 'podcasts', 'places']

// One-tap title ideas per category — the first doubles as the input placeholder
const SUGGESTIONS: Record<Category, string[]> = {
  movies:   ['Movies to watch', 'Date night picks', 'Friday horror'],
  series:   ['Shows to binge', 'Comfort shows', 'One-season wonders'],
  books:    ['Books to read', 'Beach reads', 'Mind-benders'],
  music:    ['Music to hear', 'Gym bangers', 'Sunday tunes'],
  games:    ['Games to play', 'Co-op nights', 'Cozy games'],
  podcasts: ['Podcasts to hear', 'Commute listens', 'True crime fix'],
  places:   ['Places to go', 'Café bucket list', 'Weekend trips'],
}

const NOTE_PLACEHOLDER: Record<Category, string> = {
  movies:   'e.g. Horror only, nothing sad.',
  series:   'e.g. Nothing longer than 3 seasons.',
  books:    'e.g. Fiction only, please.',
  music:    'e.g. No mainstream pop.',
  games:    'e.g. Co-op or cozy only.',
  podcasts: 'e.g. True crime & tech.',
  places:   'e.g. Brunch spots in Bratislava.',
}

export default function CreateListModal({ userId, onClose }: { userId: string; onClose: () => void }) {
  const router = useRouter()
  const [category, setCategory] = useState<Category>('movies')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [showNote, setShowNote] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const meta = CATEGORY_META[category]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  function pickCategory(cat: Category) {
    // Swap an untouched suggested title along with the category
    if (!title.trim() || SUGGESTIONS[category].includes(title)) setTitle('')
    setCategory(cat)
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    // List titles/notes are public (on /r and /u pages) — keep them clean
    if (containsProfanity(title) || containsProfanity(description)) return setError(PROFANITY_MESSAGE)
    setLoading(true)
    setError('')
    const supabase = createClient()

    // Retry on the (rare) token collision — unique constraint on `token`
    let lastError = null
    for (let attempt = 0; attempt < 3; attempt++) {
      const { error } = await supabase.from('recommendation_lists').insert({
        user_id: userId,
        category,
        title: title.trim(),
        description: description.trim() || null,
        token: generateToken(),
        is_public: true,
      })
      lastError = error
      if (!error) break
      if (error.code !== '23505') break // not a duplicate — don't retry
    }

    if (lastError) {
      setError(lastError.message?.includes('shelf_limit_reached')
        ? 'You’ve used all your shelves. Invite friends to unlock more.'
        : 'Failed to create the list. Check your connection and try again.')
      setLoading(false)
    } else {
      router.refresh()
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-ink/40 " onClick={onClose}>
      <div
        className="relative frost-strong rounded-3xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden shadow-card  animate-pop-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Accent glow — re-tints with the selected category */}
        <div aria-hidden className="absolute -top-28 left-1/2 -translate-x-1/2 w-72 h-52 rounded-full blur-[90px] pointer-events-none transition-all duration-700"
          style={{ background: meta.accent, opacity: 0.14 }} />

        {/* Fixed header — stays put while the form scrolls */}
        <div className="relative shrink-0 flex items-center justify-between px-5 sm:px-6 pt-5 sm:pt-6 pb-4">
          <h2 className="text-lg font-bold text-ink">New list</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-ink-3 hover:text-ink hover:bg-sunken transition-colors" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative overflow-y-auto overflow-x-hidden modal-scroll px-5 sm:px-6 pb-5 sm:pb-6">
          <form onSubmit={handleCreate} className="flex flex-col gap-5">

            {/* ── Category grid ── */}
            <div className="grid grid-cols-4 gap-2">
              {CATEGORIES.map(cat => {
                const m = CATEGORY_META[cat]
                const selected = category === cat
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => pickCategory(cat)}
                    className={`group flex flex-col items-center gap-1.5 pt-3 pb-2.5 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 ${
                      selected ? '' : 'bg-sunken border-line hover:bg-sunken'
                    }`}
                    style={selected
                      ? { background: `color-mix(in srgb, ${m.accent} 8%, transparent)`, borderColor: `color-mix(in srgb, ${m.accent} 33%, transparent)`, boxShadow: `0 8px 24px color-mix(in srgb, ${m.accent} 13%, transparent)` }
                      : undefined}
                  >
                    <span className="w-8 h-8 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
                      style={{ background: selected ? `color-mix(in srgb, ${m.accent} 13%, transparent)` : 'rgba(255,255,255,0.05)' }}>
                      <m.Icon className="w-4 h-4 transition-colors" style={{ color: selected ? m.accent : 'var(--ink-3)' }} />
                    </span>
                    <span className="text-[10px] font-bold transition-colors" style={{ color: selected ? m.accent : 'var(--ink-3)' }}>
                      {m.label}
                    </span>
                  </button>
                )
              })}
              {/* Teaser cell — completes the 4×2 grid */}
              <div className="flex flex-col items-center justify-center gap-1.5 pt-3 pb-2.5 rounded-2xl border border-dashed border-line bg-sunken cursor-default"
                title="Games, podcasts, places… and more shelves are coming">
                <span className="w-8 h-8 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-ink-3" />
                </span>
                <span className="text-[10px] font-bold text-ink-3">Soon</span>
              </div>
            </div>

            {/* ── Name + one-tap suggestions ── */}
            <div className="flex flex-col gap-2">
              <label htmlFor="list-title" className="text-sm font-medium text-ink-2">List name</label>
              <input
                id="list-title"
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder={`e.g. ${SUGGESTIONS[category][0]}`}
                maxLength={60}
                required
                className="w-full px-4 py-2.5 rounded-xl bg-sunken border border-line text-ink placeholder-ink-3 focus:outline-none focus:border-line-firm transition-all"
                style={{ caretColor: meta.accent }}
              />
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTIONS[category].map(sug => {
                  const active = title === sug
                  return (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => setTitle(active ? '' : sug)}
                      className={`text-[11px] font-medium px-2.5 py-1 rounded-full border transition-all ${
                        active ? '' : 'border-line bg-sunken text-ink-2 hover:text-ink hover:bg-sunken'
                      }`}
                      style={active ? { background: `color-mix(in srgb, ${meta.accent} 9%, transparent)`, borderColor: `color-mix(in srgb, ${meta.accent} 31%, transparent)`, color: meta.accent } : undefined}
                    >
                      {sug}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* ── Optional note, tucked away until needed ── */}
            {showNote ? (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="list-note" className="text-sm font-medium text-ink-2">Note for friends</label>
                <textarea
                  id="list-note" rows={2} ref={desktopAutoFocus}
                  placeholder={NOTE_PLACEHOLDER[category]}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  maxLength={200}
                  className="w-full px-4 py-2.5 rounded-xl bg-sunken border border-line text-ink placeholder-ink-3 focus:outline-none focus:border-line-firm transition-all resize-none"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowNote(true)}
                className="self-start inline-flex items-center gap-1.5 text-xs text-ink-3 hover:text-ink-2 transition-colors"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                Add a note for friends (optional)
              </button>
            )}

            {/* ── Live preview — what friends will see ── */}
            <div>
              <p className="text-[10px] uppercase tracking-widest text-ink-3 font-bold mb-1.5">Friends will see</p>
              <div className="frost rounded-2xl px-3.5 py-3 flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl flex items-center justify-center border flex-shrink-0 transition-all duration-300"
                  style={{ background: `color-mix(in srgb, ${meta.accent} 8%, transparent)`, borderColor: `color-mix(in srgb, ${meta.accent} 21%, transparent)` }}>
                  <meta.Icon className="w-4 h-4" style={{ color: meta.accent }} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-ink truncate">
                    {title.trim() || SUGGESTIONS[category][0]}
                  </p>
                  <p className="text-[11px] text-ink-3 flex items-center gap-1">
                    <LinkIcon className="w-3 h-3" /> rcmndly.com/r/•••••
                  </p>
                </div>
                <span className="text-[9px] uppercase font-bold px-2 py-1 rounded-full flex-shrink-0 transition-all duration-300"
                  style={{ color: meta.accent, background: `color-mix(in srgb, ${meta.accent} 8%, transparent)` }}>
                  {meta.label}
                </span>
              </div>
            </div>

            {error && <p className="text-sm text-danger">{error}</p>}

            {/* ── Create — themed to the category ── */}
            <button
              type="submit"
              disabled={loading || !title.trim()}
              className="w-full py-3 rounded-2xl font-bold text-ink transition-all hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0 flex items-center justify-center gap-2"
              style={{ background: `linear-gradient(135deg, ${meta.accent}, color-mix(in srgb, ${meta.accent} 60%, transparent))`, boxShadow: `0 12px 32px color-mix(in srgb, ${meta.accent} 19%, transparent)` }}
            >
              {loading
                ? <Loader2 className="w-4 h-4 animate-spin" />
                : <>Create {meta.label.toLowerCase()} list</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

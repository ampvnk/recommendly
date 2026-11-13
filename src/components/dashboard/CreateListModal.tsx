'use client'
import { CategoryIconTile } from '@/components/ui/CategoryBadge'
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
        className="relative bg-surface border border-line rounded-card w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden shadow-lift animate-pop-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Fixed header — stays put while the form scrolls */}
        <div className="relative shrink-0 flex items-center justify-between px-5 sm:px-6 pt-5 sm:pt-6 pb-4">
          <h2 className="font-display text-2xl font-bold text-ink">New list</h2>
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
                    aria-pressed={selected}
                    className={`flex flex-col items-center gap-1.5 pt-3 pb-2.5 rounded-ui border transition-colors ${
                      selected ? 'border-ink bg-paper' : 'border-line hover:border-line-firm'
                    }`}
                  >
                    <CategoryIconTile category={cat} size={32} />
                    <span className={`text-xs font-medium ${selected ? 'text-ink' : 'text-ink-2'}`}>
                      {m.label}
                    </span>
                  </button>
                )
              })}
              {/* Teaser cell — completes the 4×2 grid */}
              <div className="flex flex-col items-center justify-center gap-1.5 pt-3 pb-2.5 rounded-ui border border-dashed border-line cursor-default"
                title="Games, podcasts, places… and more shelves are coming">
                <span className="w-8 h-8 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-ink-3" />
                </span>
                <span className="text-xs text-ink-3">Soon</span>
              </div>
            </div>

            {/* ── Name + one-tap suggestions ── */}
            <div className="flex flex-col gap-2">
              <label htmlFor="list-title" className="text-sm font-semibold text-ink">List name</label>
              <input
                id="list-title"
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder={`e.g. ${SUGGESTIONS[category][0]}`}
                maxLength={60}
                required
                className="w-full min-h-12 px-3.5 rounded-ui bg-surface border border-line-firm text-ink placeholder-ink-3 outline-none focus:border-brand focus:shadow-[0_0_0_3px_var(--brand-wash)] transition-[border-color,box-shadow]"
              />
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTIONS[category].map(sug => {
                  const active = title === sug
                  return (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => setTitle(active ? '' : sug)}
                      aria-pressed={active}
                      className={`text-[13px] px-3 py-1 rounded-full border transition-colors ${
                        active ? 'border-ink text-ink bg-paper' : 'border-line text-ink-2 hover:text-ink hover:border-line-firm'
                      }`}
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
                <label htmlFor="list-note" className="text-sm font-semibold text-ink">Note for friends</label>
                <textarea
                  id="list-note" rows={2} ref={desktopAutoFocus}
                  placeholder={NOTE_PLACEHOLDER[category]}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  maxLength={200}
                  className="w-full px-3.5 py-3 rounded-ui bg-surface border border-line-firm text-ink placeholder-ink-3 outline-none focus:border-brand focus:shadow-[0_0_0_3px_var(--brand-wash)] transition-[border-color,box-shadow] resize-none"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowNote(true)}
                className="self-start inline-flex items-center gap-1.5 text-sm text-ink-2 underline underline-offset-4 decoration-line-firm hover:text-ink hover:decoration-current transition-colors"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                Add a note for friends (optional)
              </button>
            )}

            {/* ── Live preview — what friends will see ── */}
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.06em] text-ink-3 mb-2">Friends will see</p>
              <div className="rounded-ui bg-paper border border-line px-3.5 py-3 flex items-center gap-3">
                <CategoryIconTile category={category} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold text-ink truncate">
                    {title.trim() || SUGGESTIONS[category][0]}
                  </p>
                  <p className="font-mono text-xs text-ink-3 flex items-center gap-1">
                    <LinkIcon className="w-3 h-3" /> rcmndly.com/r/•••••
                  </p>
                </div>
              </div>
            </div>

            {error && <p className="text-sm text-danger">{error}</p>}

            {/* ── Create: the one cobalt thing in the dialog ── */}
            <button
              type="submit"
              disabled={loading || !title.trim()}
              className="w-full min-h-12 rounded-ui font-semibold text-[15px] bg-brand transition-[filter,opacity] hover:brightness-110 disabled:opacity-40 flex items-center justify-center gap-2"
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

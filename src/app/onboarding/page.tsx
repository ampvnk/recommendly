'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, ArrowLeft, Check, Sparkles, Film, Tv, Music, BookOpen, PenLine, Inbox, Gamepad2, Podcast, MapPin } from 'lucide-react'
import { generateToken } from '@/lib/utils'
import type { Category } from '@/types'
import { createClient } from '@/lib/supabase/client'
import type { Favorites } from '@/types'
import { cn, desktopAutoFocus } from '@/lib/utils'

import { GENRES, CATEGORY_META } from '@/lib/categories'
import SiteNav from '@/components/SiteNav'

const MOVIE_GENRES = GENRES.movies
const SERIES_GENRES = GENRES.series
const MUSIC_GENRES = GENRES.music
const BOOK_GENRES  = GENRES.books

// Every accent is a category hue, so the step colour is the same colour that
// shelf carries everywhere else and it follows the theme. The six labels also
// feed the step strip at the foot of the card.
const STEPS = [
  { key: 'movies', icon: Film,     label: 'Movies',     title: 'What do you watch?',     sub: 'Pick your favorite movie genres',             accent: 'var(--cat-movies)' },
  { key: 'series', icon: Tv,       label: 'Series',     title: 'What do you binge?',     sub: 'Pick your favorite series genres',            accent: 'var(--cat-series)' },
  { key: 'music',  icon: Music,    label: 'Music',      title: 'What do you listen to?', sub: 'Pick genres and name a favorite artist',      accent: 'var(--cat-music)' },
  { key: 'books',  icon: BookOpen, label: 'Books',      title: 'What do you read?',      sub: 'Pick the genres you enjoy',                   accent: 'var(--cat-books)' },
  { key: 'bio',    icon: PenLine,  label: 'Bio',        title: 'Say hi to your friends', sub: 'A short bio for your public profile',         accent: 'var(--cat-series)' },
  { key: 'firstlist', icon: Inbox, label: 'First list', title: 'Create your first list', sub: 'Pick a category, share the link right after', accent: 'var(--brand)' },
] as const

// Label, icon and accent come from CATEGORY_META; only the default list title
// is specific to this screen.
const DEFAULT_TITLES: Record<Category, string> = {
  movies: 'Movies to watch',
  series: 'Shows to binge',
  books: 'Books to read',
  music: 'Music to hear',
  games: 'Games to play',
  podcasts: 'Podcasts to hear',
  places: 'Places to go',
}
const LIST_CATEGORIES = (Object.keys(DEFAULT_TITLES) as Category[]).map(key => ({
  key,
  label: CATEGORY_META[key].label,
  Icon: CATEGORY_META[key].Icon,
  accent: CATEGORY_META[key].accent,
  defaultTitle: DEFAULT_TITLES[key],
}))

// The manual's field: surface ground, firm border, brand ring on focus.
const FIELD =
  'w-full h-11 px-4 rounded-ui bg-surface border border-line-firm text-ink ' +
  'placeholder-ink-3 text-sm outline-none transition-[border-color,box-shadow] ' +
  'focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_var(--brand-wash)]'

function GenreChips({ options, selected, onToggle, accent }: {
  options: string[]; selected: string[]; onToggle: (g: string) => void; accent: string
}) {
  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {options.map(g => {
        const active = selected.includes(g)
        return (
          <button
            key={g}
            type="button"
            onClick={() => onToggle(g)}
            className={cn(
              'inline-flex items-center h-8 px-3 rounded-ui text-[13px] font-bold border transition-colors',
              active ? '' : 'bg-surface border-line-firm text-ink-2 hover:text-ink hover:bg-sunken'
            )}
            style={active ? {
              background: `color-mix(in srgb, ${accent} 12%, transparent)`,
              borderColor: `color-mix(in srgb, ${accent} 40%, transparent)`,
              color: accent,
            } : undefined}
          >
            {active && <Check className="w-3.5 h-3.5 mr-1.5" />}
            {g}
          </button>
        )
      })}
    </div>
  )
}

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)

  const [movieGenres, setMovieGenres] = useState<string[]>([])
  const [seriesGenres, setSeriesGenres] = useState<string[]>([])
  const [favoriteShow, setFavoriteShow] = useState('')
  const [musicGenres, setMusicGenres] = useState<string[]>([])
  const [bookGenres, setBookGenres]   = useState<string[]>([])
  const [favoriteArtist, setFavoriteArtist] = useState('')
  const [favoriteMovie, setFavoriteMovie]   = useState('')
  const [favoriteBook, setFavoriteBook]     = useState('')
  const [bio, setBio] = useState('')
  const [listCategory, setListCategory] = useState<Category | null>(null)
  const [listTitle, setListTitle] = useState('')

  // Suggest the category where the user picked the most genres
  const suggestedCategory: Category = (() => {
    const counts: [Category, number][] = [
      ['movies', movieGenres.length],
      ['series', seriesGenres.length],
      ['books', bookGenres.length],
      ['music', musicGenres.length],
    ]
    counts.sort((a, b) => b[1] - a[1])
    return counts[0][1] > 0 ? counts[0][0] : 'movies'
  })()
  const activeCategory = listCategory ?? suggestedCategory
  const activeCatMeta = LIST_CATEGORIES.find(c => c.key === activeCategory)!

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push('/auth/login')
      else setUserId(data.user.id)
    })
  }, [router])

  function toggle(list: string[], set: (v: string[]) => void) {
    return (g: string) => set(list.includes(g) ? list.filter(x => x !== g) : [...list, g])
  }

  async function finish(withList = false) {
    if (!userId) return
    setSaving(true)
    const favorites: Favorites = {
      movie_genres: movieGenres,
      series_genres: seriesGenres,
      favorite_show: favoriteShow || undefined,
      music_genres: musicGenres,
      book_genres: bookGenres,
      favorite_artists: favoriteArtist ? [favoriteArtist] : [],
      favorite_movie: favoriteMovie || undefined,
      favorite_book: favoriteBook || undefined,
    }
    const supabase = createClient()
    try {
      await supabase.from('profiles').update({ favorites, ...(bio ? { bio } : {}) }).eq('id', userId)

      if (withList) {
        const title = listTitle.trim() || activeCatMeta.defaultTitle
        // Retry on the (rare) token collision
        for (let attempt = 0; attempt < 3; attempt++) {
          const { error } = await supabase.from('recommendation_lists').insert({
            user_id: userId,
            category: activeCategory,
            title,
            token: generateToken(),
            is_public: true,
          })
          if (!error || error.code !== '23505') break
        }
      }
    } catch { /* saving is best-effort — still land on the dashboard */ }
    router.push('/dashboard')
    router.refresh()
  }

  const current = STEPS[step]
  const Icon = current.icon
  const isLast = step === STEPS.length - 1

  return (
    <div className="min-h-screen flex flex-col">
      <SiteNav />

      <div className="w-full max-w-xl mx-auto flex-1 flex flex-col justify-center px-4 py-8">
        {/* One card holds the whole step. The manual's shape: progress on top,
            the question in the middle, the way out and the way on at the foot,
            and the six stops along the bottom so the end is visible from the
            start. */}
        <div className="frost-strong rounded-card overflow-hidden">

          {/* Progress. Filled segments carry the colour of their own step, so
              the bar reads as a trail of the shelves already answered. */}
          <div className="flex gap-1 p-4 pb-0">
            {STEPS.map((s, i) => (
              <span key={s.key} className="flex-1 h-1 rounded-full overflow-hidden bg-sunken">
                <span
                  className="block h-full rounded-full transition-[width] duration-500"
                  style={{ width: i <= step ? '100%' : '0%', background: s.accent }}
                />
              </span>
            ))}
          </div>

          <div className="p-5 sm:p-7">
            {/* Step header */}
            <div className="text-center" key={current.key}>
              <span
                className="w-11 h-11 rounded-ui flex items-center justify-center mx-auto mb-3 border animate-pop-in"
                style={{
                  background: `color-mix(in srgb, ${current.accent} 12%, transparent)`,
                  borderColor: `color-mix(in srgb, ${current.accent} 32%, transparent)`,
                }}
              >
                <Icon className="w-5 h-5" style={{ color: current.accent }} />
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-ink tracking-tight text-balance">{current.title}</h1>
              <p className="text-ink-2 text-[13px] mt-1.5">{current.sub}</p>
            </div>

            {/* Step content */}
            <div className="mt-6">
              {step === 0 && (
                <div className="flex flex-col gap-4">
                  <GenreChips options={MOVIE_GENRES} selected={movieGenres} onToggle={toggle(movieGenres, setMovieGenres)} accent={current.accent} />
                  <input
                    type="text" value={favoriteMovie} onChange={e => setFavoriteMovie(e.target.value)}
                    placeholder="All-time favorite movie? (optional)"
                    className={FIELD}
                  />
                </div>
              )}
              {step === 1 && (
                <div className="flex flex-col gap-4">
                  <GenreChips options={SERIES_GENRES} selected={seriesGenres} onToggle={toggle(seriesGenres, setSeriesGenres)} accent={current.accent} />
                  <input
                    type="text" value={favoriteShow} onChange={e => setFavoriteShow(e.target.value)}
                    placeholder="A show you&rsquo;d rewatch tomorrow? (optional)"
                    className={FIELD}
                  />
                </div>
              )}
              {step === 2 && (
                <div className="flex flex-col gap-4">
                  <GenreChips options={MUSIC_GENRES} selected={musicGenres} onToggle={toggle(musicGenres, setMusicGenres)} accent={current.accent} />
                  <input
                    type="text" value={favoriteArtist} onChange={e => setFavoriteArtist(e.target.value)}
                    placeholder="An artist you never skip? (optional)"
                    className={FIELD}
                  />
                </div>
              )}
              {step === 3 && (
                <div className="flex flex-col gap-4">
                  <GenreChips options={BOOK_GENRES} selected={bookGenres} onToggle={toggle(bookGenres, setBookGenres)} accent={current.accent} />
                  <input
                    type="text" value={favoriteBook} onChange={e => setFavoriteBook(e.target.value)}
                    placeholder="A book you always recommend? (optional)"
                    className={FIELD}
                  />
                </div>
              )}
              {step === 4 && (
                <div className="flex flex-col gap-1.5">
                  <textarea
                    rows={4} maxLength={200} ref={desktopAutoFocus}
                    value={bio} onChange={e => setBio(e.target.value)}
                    placeholder="Movie nerd, vinyl collector, always reading two books at once..."
                    className={`${FIELD} h-auto py-3 resize-none`}
                  />
                  <p className="text-xs text-ink-3 text-right">{bio.length}/200</p>
                </div>
              )}
              {step === 5 && (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-2">
                    {LIST_CATEGORIES.map(c => {
                      const active = activeCategory === c.key
                      return (
                        <button
                          key={c.key}
                          type="button"
                          onClick={() => { setListCategory(c.key); setListTitle('') }}
                          className={cn(
                            'flex items-center gap-2 h-11 px-3 rounded-ui border text-[13px] font-bold transition-colors',
                            active ? '' : 'bg-surface border-line-firm text-ink-2 hover:text-ink hover:bg-sunken'
                          )}
                          style={active ? {
                            background: `color-mix(in srgb, ${c.accent} 12%, transparent)`,
                            borderColor: `color-mix(in srgb, ${c.accent} 40%, transparent)`,
                            color: c.accent,
                          } : undefined}
                        >
                          <c.Icon className="w-4 h-4 flex-shrink-0" />
                          {c.label}
                          {c.key === suggestedCategory && !listCategory && (
                            <span className="ml-auto text-[9px] font-black uppercase tracking-wider text-ink-3">For you</span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                  <input
                    type="text" value={listTitle} onChange={e => setListTitle(e.target.value)}
                    maxLength={80}
                    placeholder={activeCatMeta.defaultTitle}
                    className={FIELD}
                  />
                  <p className="text-xs text-ink-3 text-center -mt-2">
                    You&apos;ll get a share link for it right on your dashboard.
                  </p>
                </div>
              )}
            </div>

            {/* Way out on the left, way on to the right. Back only exists once
                there is something to go back to. */}
            <div className="flex items-center justify-between gap-3 mt-7">
              <div className="flex items-center gap-1">
                {step > 0 && (
                  <button onClick={() => setStep(s => s - 1)} aria-label="Back"
                    className="w-9 h-9 rounded-ui flex items-center justify-center text-ink-3 hover:text-ink hover:bg-sunken transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => (isLast ? finish(false) : router.push('/dashboard'))}
                  disabled={saving}
                  className="px-2 h-9 text-xs font-semibold text-ink-3 hover:text-ink-2 transition-colors whitespace-nowrap"
                >
                  {/* The long form wraps to two lines on a phone and makes the
                      row taller than the button beside it. */}
                  <span className="sm:hidden">Skip</span>
                  <span className="hidden sm:inline">
                    {isLast ? 'Skip, I\u2019ll create a list later' : 'Skip for now'}
                  </span>
                </button>
              </div>

              <button
                onClick={() => (isLast ? finish(true) : setStep(s => s + 1))}
                disabled={saving}
                className="flex items-center gap-2 h-10 px-5 rounded-ui text-white text-sm font-bold bg-brand shadow-lift transition-transform hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {saving ? 'Saving…' : isLast ? <>Create &amp; finish <Sparkles className="w-4 h-4" /></> : <>Continue <ArrowRight className="w-4 h-4" /></>}
              </button>
            </div>
          </div>

          {/* The six stops. The promise of the progress bar, spelled out: a
              person can see the end before they start. */}
          <div className="flex gap-3 px-5 py-3 overflow-x-auto border-t border-line bg-paper">
            {STEPS.map((s, i) => {
              const StepIcon = s.icon
              const done = i <= step
              return (
                <span key={s.key} className="flex items-center gap-1 text-[10px] font-bold whitespace-nowrap"
                  style={{ color: done ? s.accent : 'var(--ink-3)' }}>
                  <StepIcon className="w-3 h-3" /> {s.label}
                </span>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

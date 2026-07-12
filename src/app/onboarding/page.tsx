'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, ArrowLeft, Check, Sparkles, Film, Tv, Music, BookOpen, PenLine, Inbox, Gamepad2, Podcast, MapPin } from 'lucide-react'
import { generateToken } from '@/lib/utils'
import type { Category } from '@/types'
import { createClient } from '@/lib/supabase/client'
import type { Favorites } from '@/types'
import { cn, desktopAutoFocus } from '@/lib/utils'

import { GENRES } from '@/lib/categories'

const MOVIE_GENRES = GENRES.movies
const SERIES_GENRES = GENRES.series
const MUSIC_GENRES = GENRES.music
const BOOK_GENRES  = GENRES.books

const STEPS = [
  { key: 'movies', icon: Film,     title: 'What do you watch?',     sub: 'Pick your favorite movie genres',          accent: '#3B82F6' },
  { key: 'series', icon: Tv,       title: 'What do you binge?',      sub: 'Pick your favorite series genres',          accent: '#A78BFA' },
  { key: 'music',  icon: Music,    title: 'What do you listen to?', sub: 'Pick genres and name a favorite artist',   accent: '#22C55E' },
  { key: 'books',  icon: BookOpen, title: 'What do you read?',      sub: 'Pick the genres you enjoy',                 accent: '#F97316' },
  { key: 'bio',    icon: PenLine,  title: 'Say hi to your friends', sub: 'A short bio for your public profile',       accent: '#A78BFA' },
  { key: 'firstlist', icon: Inbox, title: 'Create your first list', sub: 'Pick a category — share the link right after', accent: '#60a5fa' },
] as const

const LIST_CATEGORIES: { key: Category; label: string; Icon: React.ElementType; accent: string; defaultTitle: string }[] = [
  { key: 'movies', label: 'Movies', Icon: Film,     accent: '#3B82F6', defaultTitle: 'Movies to watch' },
  { key: 'series', label: 'Series', Icon: Tv,       accent: '#A78BFA', defaultTitle: 'Shows to binge' },
  { key: 'books',  label: 'Books',  Icon: BookOpen, accent: '#F97316', defaultTitle: 'Books to read' },
  { key: 'music',  label: 'Music',  Icon: Music,    accent: '#22C55E', defaultTitle: 'Music to hear' },
  { key: 'games',    label: 'Games',    Icon: Gamepad2, accent: '#EF4444', defaultTitle: 'Games to play' },
  { key: 'podcasts', label: 'Podcasts', Icon: Podcast,  accent: '#06B6D4', defaultTitle: 'Podcasts to hear' },
  { key: 'places',   label: 'Places',   Icon: MapPin,   accent: '#EC4899', defaultTitle: 'Places to go' },
]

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
              'px-4 py-2 rounded-2xl text-sm font-semibold border transition-all duration-200 hover:-translate-y-0.5',
              active ? 'text-white scale-105' : 'frost text-slate-400 hover:text-white'
            )}
            style={active ? { background: accent, borderColor: accent, boxShadow: `0 8px 24px ${accent}50` } : undefined}
          >
            {active && <Check className="w-3.5 h-3.5 inline mr-1.5 -mt-0.5" />}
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
    <div className="relative min-h-screen flex flex-col items-center justify-center px-4 py-10">
      {/* Blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[15%] -left-[10%] w-[55%] h-[55%] rounded-full blur-[150px]"
          style={{ background: `${current.accent}30`, transition: 'background 0.7s ease' }} />
        <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[140px]"
          style={{ background: 'rgba(124,58,237,0.15)' }} />
      </div>

      {/* Brand pill — consistent with the rest of the app */}
      <header className="relative z-10 flex justify-center mb-8">
        <div className="frost flex items-center gap-2 px-4 py-2 rounded-full shadow-xl shadow-black/30">
          <span className="w-5 h-5 rounded-md flex items-center justify-center text-white text-[10px] font-black bg-brand">R</span>
          <span className="text-xs font-bold tracking-tight text-white">Recommendly</span>
          <span className="px-1.5 py-0.5 rounded-md bg-blue-500/15 border border-blue-400/30 text-blue-300 text-[9px] font-bold tracking-wider uppercase leading-none">Beta</span>
        </div>
      </header>

      <div className="relative z-10 w-full max-w-xl">

        {/* Progress */}
        <div className="flex items-center gap-2 mb-10 max-w-xs mx-auto">
          {STEPS.map((s, i) => (
            <div key={s.key} className="flex-1 h-1.5 rounded-full overflow-hidden bg-white/8">
              <div className="h-full rounded-full transition-all duration-500"
                style={{ width: i <= step ? '100%' : '0%', background: s.accent }} />
            </div>
          ))}
        </div>

        {/* Step header */}
        <div className="text-center mb-8" key={current.key}>
          <div className="frost w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5 animate-pop-in"
            style={{ background: `${current.accent}14`, borderColor: `${current.accent}30` }}>
            <Icon className="w-7 h-7" style={{ color: current.accent }} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight animate-slide-up">{current.title}</h1>
          <p className="text-slate-400 text-sm mt-2 animate-slide-up">{current.sub}</p>
        </div>

        {/* Step content */}
        <div className="frost-strong rounded-3xl p-6 sm:p-8 shadow-2xl shadow-black/50 mb-6">
          {step === 0 && (
            <div className="flex flex-col gap-5">
              <GenreChips options={MOVIE_GENRES} selected={movieGenres} onToggle={toggle(movieGenres, setMovieGenres)} accent={current.accent} />
              <input
                type="text" value={favoriteMovie} onChange={e => setFavoriteMovie(e.target.value)}
                placeholder="All-time favorite movie? (optional)"
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500/50 transition-all"
              />
            </div>
          )}
          {step === 1 && (
            <div className="flex flex-col gap-5">
              <GenreChips options={SERIES_GENRES} selected={seriesGenres} onToggle={toggle(seriesGenres, setSeriesGenres)} accent={current.accent} />
              <input
                type="text" value={favoriteShow} onChange={e => setFavoriteShow(e.target.value)}
                placeholder="A show you'd rewatch tomorrow? (optional)"
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-purple-500/50 transition-all"
              />
            </div>
          )}
          {step === 2 && (
            <div className="flex flex-col gap-5">
              <GenreChips options={MUSIC_GENRES} selected={musicGenres} onToggle={toggle(musicGenres, setMusicGenres)} accent={current.accent} />
              <input
                type="text" value={favoriteArtist} onChange={e => setFavoriteArtist(e.target.value)}
                placeholder="An artist you never skip? (optional)"
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-green-500/50 transition-all"
              />
            </div>
          )}
          {step === 3 && (
            <div className="flex flex-col gap-5">
              <GenreChips options={BOOK_GENRES} selected={bookGenres} onToggle={toggle(bookGenres, setBookGenres)} accent={current.accent} />
              <input
                type="text" value={favoriteBook} onChange={e => setFavoriteBook(e.target.value)}
                placeholder="A book you always recommend? (optional)"
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-orange-500/50 transition-all"
              />
            </div>
          )}
          {step === 4 && (
            <div className="flex flex-col gap-2">
              <textarea
                rows={4} maxLength={200} ref={desktopAutoFocus}
                value={bio} onChange={e => setBio(e.target.value)}
                placeholder="Movie nerd, vinyl collector, always reading two books at once..."
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500/50 transition-all resize-none"
              />
              <p className="text-xs text-slate-600 text-right">{bio.length}/200</p>
            </div>
          )}
          {step === 5 && (
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-2 gap-2.5">
                {LIST_CATEGORIES.map(c => {
                  const active = activeCategory === c.key
                  return (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => { setListCategory(c.key); setListTitle('') }}
                      className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl border text-sm font-bold transition-all ${active ? 'text-white' : 'frost text-slate-400 hover:text-white'}`}
                      style={active ? { background: `${c.accent}22`, borderColor: `${c.accent}66`, color: c.accent } : undefined}
                    >
                      <c.Icon className="w-4 h-4" />
                      {c.label}
                      {c.key === suggestedCategory && !listCategory && (
                        <span className="ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-white/10 text-slate-300">FOR YOU</span>
                      )}
                    </button>
                  )
                })}
              </div>
              <input
                type="text" value={listTitle} onChange={e => setListTitle(e.target.value)}
                maxLength={80}
                placeholder={activeCatMeta.defaultTitle}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500/50 transition-all"
              />
              <p className="text-xs text-slate-500 text-center -mt-2">
                You&apos;ll get a share link for it right on your dashboard.
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          {step > 0 ? (
            <button onClick={() => setStep(s => s - 1)}
              className="frost flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/10 transition-all">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          ) : <span />}

          <div className="flex items-center gap-3">
            <button onClick={() => isLast ? finish(true) : setStep(s => s + 1)}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 text-white font-bold rounded-xl transition-all hover:-translate-y-0.5 shadow-[0_10px_30px_rgba(59,130,246,0.35)] disabled:opacity-60 bg-brand">
              {saving ? 'Saving…' : isLast ? <>Create & finish <Sparkles className="w-4 h-4" /></> : <>Next <ArrowRight className="w-4 h-4" /></>}
            </button>
          </div>
        </div>

        {/* Skip */}
        <p className="text-center mt-6">
          <button onClick={() => isLast ? finish(false) : router.push('/dashboard')} disabled={saving}
            className="text-xs text-slate-600 hover:text-slate-400 transition-colors">
            {isLast ? "Skip — I'll create a list later" : 'Skip for now — you can fill this in later'}
          </button>
        </p>
      </div>
    </div>
  )
}

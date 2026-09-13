// Single source of truth for category visuals & taxonomy.
// Page-specific shade variants (story canvas, /r page themes) may derive
// from these accents but live next to their consumers.
import { Film, Tv, BookOpen, Music, Gamepad2, Podcast, MapPin } from 'lucide-react'
import type { Category } from '@/types'

export const BRAND_GRADIENT = 'linear-gradient(120deg, #4F46E5, #7C3AED)'

// `one` is the singular the copy actually needs. Trimming the plural label
// was producing "Pick a serie" and "Send them a serie tip", and there is no
// rule that turns Series into Show or Music into Song either.
export const CATEGORY_META: Record<Category, { label: string; one: string; Icon: React.ElementType; accent: string }> = {
  movies: { label: 'Movies', one: 'movie', Icon: Film,     accent: 'var(--cat-movies)' },
  series: { label: 'Series', one: 'show',  Icon: Tv,       accent: 'var(--cat-series)' },
  books:  { label: 'Books',  one: 'book',  Icon: BookOpen, accent: 'var(--cat-books)' },
  music:  { label: 'Music',  one: 'song',  Icon: Music,    accent: 'var(--cat-music)' },
  games:    { label: 'Games',    one: 'game',    Icon: Gamepad2, accent: 'var(--cat-games)' },
  podcasts: { label: 'Podcasts', one: 'podcast', Icon: Podcast,  accent: 'var(--cat-podcasts)' },
  places:   { label: 'Places',   one: 'place',   Icon: MapPin,   accent: 'var(--cat-places)' },
}

export const CATEGORY_ICON: Record<Category, React.ElementType> = {
  movies: Film, series: Tv, books: BookOpen, music: Music,
  games: Gamepad2, podcasts: Podcast, places: MapPin,
}

export const CATEGORY_BLOBS: Record<Category, { a: string; b: string; c: string }> = {
  movies: {
    a: 'rgba(37,  99, 235, 0.32)',   // blue-600
    b: 'rgba(29,  78, 216, 0.26)',   // blue-700
    c: 'rgba(124, 58, 237, 0.12)',   // violet accent
  },
  series: {
    a: 'rgba(124, 58, 237, 0.30)',   // purple-600
    b: 'rgba(109, 40, 217, 0.24)',   // purple-700
    c: 'rgba(37,  99, 235, 0.12)',   // blue accent
  },
  books: {
    a: 'rgba(234,  88,  12, 0.26)',  // orange-600
    b: 'rgba(194,  65,  12, 0.22)',  // orange-700
    c: 'rgba(219,  39, 119, 0.10)',  // pink accent
  },
  music: {
    a: 'rgba( 22, 163,  74, 0.28)',  // green-600
    b: 'rgba( 21, 128,  61, 0.22)',  // green-700
    c: 'rgba( 37,  99, 235, 0.10)',  // blue accent
  },
  games: {
    a: 'rgba(220,  38,  38, 0.26)',  // red-600
    b: 'rgba(185,  28,  28, 0.20)',  // red-700
    c: 'rgba(124,  58, 237, 0.10)',  // violet accent
  },
  podcasts: {
    a: 'rgba(  8, 145, 178, 0.26)',  // cyan-600
    b: 'rgba( 14, 116, 144, 0.20)',  // cyan-700
    c: 'rgba( 37,  99, 235, 0.10)',  // blue accent
  },
  places: {
    a: 'rgba(219,  39, 119, 0.24)',  // pink-600
    b: 'rgba(190,  24,  93, 0.20)',  // pink-700
    c: 'rgba(234,  88,  12, 0.10)',  // orange accent
  },
}


// "I consumed this" verbs — buttons say the action, badges say the past state
export const CATEGORY_DONE: Record<Category, { verb: string; done: string }> = {
  movies:   { verb: 'Watched it', done: 'Watched' },
  series:   { verb: 'Watched it', done: 'Watched' },
  books:    { verb: 'Read it',    done: 'Read' },
  music:    { verb: 'Listened',   done: 'Listened' },
  podcasts: { verb: 'Listened',   done: 'Listened' },
  games:    { verb: 'Played it',  done: 'Played' },
  places:   { verb: 'Been there', done: 'Visited' },
}

// Genre taxonomy — used by onboarding AND settings (keep them in sync here)
export const GENRES: Record<Category, string[]> = {
  movies: ['Action', 'Comedy', 'Drama', 'Sci-Fi', 'Horror', 'Thriller', 'Romance', 'Animation', 'Documentary', 'Fantasy', 'Crime', 'Mystery'],
  series: ['Drama', 'Comedy', 'Crime', 'Sci-Fi', 'Fantasy', 'Thriller', 'Reality', 'Documentary', 'Animation', 'Sitcom', 'Mystery', 'Mini-series'],
  music:  ['Pop', 'Rock', 'Hip-Hop', 'Electronic', 'Indie', 'Jazz', 'Classical', 'R&B', 'Metal', 'Folk', 'Latin', 'Techno'],
  books:  ['Fiction', 'Non-fiction', 'Fantasy', 'Sci-Fi', 'Biography', 'Self-help', 'History', 'Thriller', 'Romance', 'Poetry', 'Philosophy', 'Business'],
  games:    ['Action', 'RPG', 'Strategy', 'Indie', 'Shooter', 'Adventure', 'Simulation', 'Puzzle', 'Horror', 'Racing', 'Sports', 'Co-op'],
  podcasts: ['True Crime', 'Comedy', 'News', 'Tech', 'Business', 'Health', 'History', 'Science', 'Sports', 'Society', 'Education', 'Interviews'],
  places:   ['Restaurants', 'Cafés', 'Bars', 'Nature', 'Museums', 'Cities', 'Hikes', 'Beaches', 'Viewpoints', 'Hidden gems', 'Nightlife', 'Day trips'],
}

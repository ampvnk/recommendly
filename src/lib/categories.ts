// Single source of truth for category visuals & taxonomy.
// Page-specific shade variants (story canvas, /r page themes) may derive
// from these accents but live next to their consumers.
import { Film, Tv, BookOpen, Music, Gamepad2, Podcast, MapPin } from 'lucide-react'
import type { Category } from '@/types'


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

// The noun for one item in a metadata line, as the manual writes it:
// "Series · 2022 · from Anna", "Book · 2020 · from Tomáš".
export const CATEGORY_NOUN: Record<Category, string> = {
  movies: 'Movie', series: 'Series', books: 'Book', music: 'Music',
  games: 'Game', podcasts: 'Podcast', places: 'Place',
}

export const CATEGORY_ICON: Record<Category, React.ElementType> = {
  movies: Film, series: Tv, books: BookOpen, music: Music,
  games: Gamepad2, podcasts: Podcast, places: MapPin,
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

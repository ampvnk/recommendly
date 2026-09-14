export type Category = 'movies' | 'series' | 'books' | 'music' | 'games' | 'podcasts' | 'places'

export const CATEGORY_CONFIG: Record<Category, { label: string; color: string; bgColor: string; borderColor: string; textColor: string }> = {
  movies: {
    label: 'Movies',
    color: 'var(--cat-movies)',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/25',
    textColor: 'text-blue-700',
  },
  series: {
    label: 'Series',
    color: 'var(--cat-series)',
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-500/25',
    textColor: 'text-purple-700',
  },
  books: {
    label: 'Books',
    color: 'var(--cat-books)',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/25',
    textColor: 'text-amber-700',
  },
  music: {
    label: 'Music',
    color: 'var(--cat-music)',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/25',
    textColor: 'text-green-700',
  },
  games: {
    label: 'Games',
    color: 'var(--cat-games)',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/25',
    textColor: 'text-red-700',
  },
  podcasts: {
    label: 'Podcasts',
    color: 'var(--cat-podcasts)',
    bgColor: 'bg-cyan-500/10',
    borderColor: 'border-cyan-500/25',
    textColor: 'text-cyan-700',
  },
  places: {
    label: 'Places',
    color: 'var(--cat-places)',
    bgColor: 'bg-pink-500/10',
    borderColor: 'border-pink-500/25',
    textColor: 'text-pink-700',
  },
}

export type RecommendationStatus = 'new' | 'completed' | 'archived'

export interface SocialLinks {
  twitter?: string
  instagram?: string
  tiktok?: string
  github?: string
  website?: string
}


export interface Favorites {
  movie_genres?: string[]
  series_genres?: string[]
  music_genres?: string[]
  book_genres?: string[]
  favorite_artists?: string[]
  favorite_movie?: string
  favorite_show?: string
  favorite_song?: string
  favorite_book?: string
}

export interface Profile {
  id: string
  username: string
  display_name: string | null
  bio: string | null
  avatar_url: string | null
  social_links: SocialLinks | null
  country: string
  birth_date: string | null
  favorites: Favorites | null
  /** listed in the sitemap and indexable by search engines (migration 024) */
  profile_indexable?: boolean
  /** library shown on the public profile; opt-in (migration 027) */
  library_public?: boolean
  /** daily new-recs digest email (default true; migration 020) */
  email_digest?: boolean
  created_at: string
}

export interface RecommendationList {
  id: string
  user_id: string
  category: Category
  title: string
  description: string | null
  token: string
  is_public: boolean
  recs_public: boolean
  /** show the shelf card on /u/<username>; the /r share link works either way */
  show_on_profile?: boolean
  created_at: string
  recommendations?: Recommendation[]
}

export interface Recommendation {
  id: string
  list_id: string
  recommender_name: string | null
  recommender_note: string | null
  /** set when a signed-in user submitted it — verified link to their profile */
  recommender_id?: string | null
  item_title: string
  item_metadata: ItemMetadata | null
  status: RecommendationStatus
  rating: number | null
  user_note: string | null
  created_at: string
}

export interface LibraryItem {
  id: string
  user_id: string
  category: Category
  item_title: string
  item_metadata: ItemMetadata | null
  rating: number | null
  source_rec_id: string | null
  created_at: string
}

export interface ItemMetadata {
  poster_url?: string
  year?: string | number
  genres?: string[]
  description?: string
  author?: string
  artist?: string
  tmdb_id?: number
  external_url?: string
  providers_link?: string   // store/streaming link (iTunes, Apple Podcasts)
}

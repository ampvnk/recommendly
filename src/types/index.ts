export type Category = 'movies' | 'series' | 'books' | 'music' | 'games' | 'podcasts' | 'places'

export const CATEGORY_CONFIG: Record<Category, { label: string; color: string; bgColor: string; borderColor: string; textColor: string }> = {
  movies: {
    label: 'Movies',
    color: '#3B82F6',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    textColor: 'text-blue-400',
  },
  series: {
    label: 'Series',
    color: '#A78BFA',
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-500/30',
    textColor: 'text-purple-400',
  },
  books: {
    label: 'Books',
    color: '#F97316',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/30',
    textColor: 'text-orange-400',
  },
  music: {
    label: 'Music',
    color: '#22C55E',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/30',
    textColor: 'text-green-400',
  },
  games: {
    label: 'Games',
    color: '#EF4444',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30',
    textColor: 'text-red-400',
  },
  podcasts: {
    label: 'Podcasts',
    color: '#06B6D4',
    bgColor: 'bg-cyan-500/10',
    borderColor: 'border-cyan-500/30',
    textColor: 'text-cyan-400',
  },
  places: {
    label: 'Places',
    color: '#EC4899',
    bgColor: 'bg-pink-500/10',
    borderColor: 'border-pink-500/30',
    textColor: 'text-pink-400',
  },
}

export type RecommendationStatus = 'new' | 'completed' | 'archived'

export interface SocialLinks {
  twitter?: string
  instagram?: string
  github?: string
  website?: string
}

export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say'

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
  gender: Gender | null
  favorites: Favorites | null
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

export interface StreamingProvider {
  provider_id: number
  provider_name: string
  logo_path: string   // e.g. /abc.jpg → https://image.tmdb.org/t/p/w45/abc.jpg
  display_priority: number
  type: 'flatrate' | 'rent' | 'buy' | 'free'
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
  providers?: StreamingProvider[]
  providers_link?: string   // JustWatch link
}

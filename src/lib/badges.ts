import {
  Inbox, Flame, Rocket, Crown, Trophy, Gem, Landmark,
  Film, Tv, BookOpen, Music, Gamepad2, Podcast, MapPin,
  FolderPlus, Layers, Sparkles, Library, Heart, HeartHandshake, Eye, CheckCheck, MailCheck, PenLine,
  Users, Megaphone, Building2, MessagesSquare, Repeat, Zap,
  UserCheck, Link2, Palette, Cake, Medal, CalendarDays, Moon,
} from 'lucide-react'
import type { Profile, RecommendationList, Category } from '@/types'
import { recGroupKey } from '@/lib/recommendations'

// Accounts created before this date earn the Founding Member badge.
const BETA_CUTOFF = Date.parse('2027-01-01T00:00:00Z')

export type BadgeGroup = 'inbox' | 'collections' | 'curator' | 'community' | 'special'

export const BADGE_GROUP_LABELS: Record<BadgeGroup, string> = {
  inbox: 'Inbox milestones',
  collections: 'Collections',
  curator: 'Curator',
  community: 'Community',
  special: 'Special',
}

// Everything a badge can be judged on. Computed from data the dashboard
// already loads — no extra queries needed. Momentary conditions (Inbox Zero)
// are fine because earned badges persist in the DB.
export interface BadgeStats {
  recsTotal: number
  recsByCategory: Record<Category, number>
  ratedCount: number
  fiveHeartCount: number
  seenCount: number
  userNoteCount: number
  notesReceivedCount: number
  listCount: number
  categoryCount: number
  maxListRecs: number
  uniqueRecommenders: number
  maxSameTitle: number
  maxRecsInDay: number
  hasNightRec: boolean
  inboxZero: boolean
  profileComplete: boolean
  socialCount: number
  tasteFull: boolean
  accountAgeDays: number
  joinedBeta: boolean
}

export interface BadgeDef {
  id: string
  name: string
  desc: string
  Icon: React.ElementType
  accent: string
  group: BadgeGroup
  progress: (s: BadgeStats) => { current: number; target: number }
}

const count = (get: (s: BadgeStats) => number, target: number) =>
  (s: BadgeStats) => ({ current: Math.min(get(s), target), target })
const flag = (get: (s: BadgeStats) => boolean) =>
  (s: BadgeStats) => ({ current: get(s) ? 1 : 0, target: 1 })

export const BADGES: BadgeDef[] = [
  // ── Inbox milestones — recommendations received ──
  { id: 'first-rec', group: 'inbox', name: 'First Taste',           desc: 'Receive your first recommendation', Icon: Inbox,    accent: '#60a5fa', progress: count(s => s.recsTotal, 1) },
  { id: 'recs-10',   group: 'inbox', name: 'Word Spreads',          desc: 'Receive 10 recommendations',        Icon: Flame,    accent: '#818cf8', progress: count(s => s.recsTotal, 10) },
  { id: 'recs-25',   group: 'inbox', name: 'Crowd Favorite',        desc: 'Receive 25 recommendations',        Icon: Rocket,   accent: '#a78bfa', progress: count(s => s.recsTotal, 25) },
  { id: 'recs-50',   group: 'inbox', name: 'Tastemaker',            desc: 'Receive 50 recommendations',        Icon: Crown,    accent: '#f59e0b', progress: count(s => s.recsTotal, 50) },
  { id: 'recs-100',  group: 'inbox', name: 'Century Club',          desc: 'Receive 100 recommendations',       Icon: Trophy,   accent: '#fbbf24', progress: count(s => s.recsTotal, 100) },
  { id: 'recs-250',  group: 'inbox', name: 'Vault Keeper',          desc: 'Receive 250 recommendations',       Icon: Gem,      accent: '#f472b6', progress: count(s => s.recsTotal, 250) },
  { id: 'recs-500',  group: 'inbox', name: 'Library of Alexandria', desc: 'Receive 500 recommendations',       Icon: Landmark, accent: '#fb7185', progress: count(s => s.recsTotal, 500) },

  // ── Collections — depth per category ──
  { id: 'movies-25', group: 'collections', name: 'Cinephile',     desc: 'Receive 25 movie recommendations',  Icon: Film,     accent: '#3b82f6', progress: count(s => s.recsByCategory.movies, 25) },
  { id: 'series-25', group: 'collections', name: 'Binge Curator', desc: 'Receive 25 series recommendations', Icon: Tv,       accent: '#a78bfa', progress: count(s => s.recsByCategory.series, 25) },
  { id: 'books-25',  group: 'collections', name: 'Bookworm',      desc: 'Receive 25 book recommendations',   Icon: BookOpen, accent: '#f97316', progress: count(s => s.recsByCategory.books, 25) },
  { id: 'music-25',  group: 'collections', name: 'Golden Ear',    desc: 'Receive 25 music recommendations',  Icon: Music,    accent: '#22c55e', progress: count(s => s.recsByCategory.music, 25) },
  { id: 'games-25',    group: 'collections', name: 'Player One',   desc: 'Receive 25 game recommendations',    Icon: Gamepad2, accent: '#EF4444', progress: count(s => s.recsByCategory.games, 25) },
  { id: 'podcasts-25', group: 'collections', name: 'All Ears',     desc: 'Receive 25 podcast recommendations', Icon: Podcast,  accent: '#06B6D4', progress: count(s => s.recsByCategory.podcasts, 25) },
  { id: 'places-25',   group: 'collections', name: 'Globetrotter', desc: 'Receive 25 place recommendations',   Icon: MapPin,   accent: '#EC4899', progress: count(s => s.recsByCategory.places, 25) },

  // ── Curator — what you do with your inbox ──
  { id: 'first-list',     group: 'curator', name: 'Open for Business',   desc: 'Create your first list',              Icon: FolderPlus,  accent: '#38bdf8', progress: count(s => s.listCount, 1) },
  { id: 'lists-6',        group: 'curator', name: 'Portfolio',           desc: 'Have 6 lists at once',                Icon: Layers,      accent: '#818cf8', progress: count(s => s.listCount, 6) },
  { id: 'all-categories', group: 'curator', name: 'Full Spectrum',       desc: 'Have lists in 4 different categories',       Icon: Sparkles,    accent: '#22c55e', progress: count(s => s.categoryCount, 4) },
  { id: 'deep-list-50',   group: 'curator', name: 'Deep Library',        desc: 'Grow one list to 50 recommendations', Icon: Library,     accent: '#c084fc', progress: count(s => s.maxListRecs, 50) },
  { id: 'ratings-10',     group: 'curator', name: 'The Critic',          desc: 'Rate 10 recommendations',             Icon: Heart,       accent: '#fb7185', progress: count(s => s.ratedCount, 10) },
  { id: 'ratings-50',     group: 'curator', name: 'Head Judge',          desc: 'Rate 50 recommendations',             Icon: HeartHandshake, accent: '#f472b6', progress: count(s => s.ratedCount, 50) },
  { id: 'five-hearts-10', group: 'curator', name: 'Heart of Gold',       desc: 'Give the full five hearts 10 times',  Icon: Heart,       accent: '#fbbf24', progress: count(s => s.fiveHeartCount, 10) },
  { id: 'seen-25',        group: 'curator', name: 'Completionist',       desc: 'Mark 25 recommendations as seen',     Icon: Eye,         accent: '#4ade80', progress: count(s => s.seenCount, 25) },
  { id: 'seen-100',       group: 'curator', name: 'Nothing Left Unseen', desc: 'Mark 100 recommendations as seen',    Icon: CheckCheck,  accent: '#34d399', progress: count(s => s.seenCount, 100) },
  { id: 'inbox-zero',     group: 'curator', name: 'Inbox Zero',          desc: 'Catch up on every rec (20+ received)', Icon: MailCheck,  accent: '#2dd4bf', progress: flag(s => s.inboxZero) },
  { id: 'notes-10',       group: 'curator', name: 'Diarist',             desc: 'Write 10 notes of your own',          Icon: PenLine,     accent: '#94a3b8', progress: count(s => s.userNoteCount, 10) },

  // ── Community — the people behind the recs ──
  { id: 'friends-5',         group: 'community', name: 'Inner Circle',     desc: 'Get recs from 5 different people',   Icon: Users,          accent: '#2dd4bf', progress: count(s => s.uniqueRecommenders, 5) },
  { id: 'friends-15',        group: 'community', name: 'Talk of the Town', desc: 'Get recs from 15 different people',  Icon: Megaphone,      accent: '#e879f9', progress: count(s => s.uniqueRecommenders, 15) },
  { id: 'friends-30',        group: 'community', name: 'The Mayor',        desc: 'Get recs from 30 different people',  Icon: Building2,      accent: '#f59e0b', progress: count(s => s.uniqueRecommenders, 30) },
  { id: 'notes-received-25', group: 'community', name: 'Pen Pals',         desc: 'Receive 25 recs with personal notes', Icon: MessagesSquare, accent: '#60a5fa', progress: count(s => s.notesReceivedCount, 25) },
  { id: 'echo-3',            group: 'community', name: 'Echo Chamber',     desc: 'One title recommended 3 times',      Icon: Repeat,         accent: '#a78bfa', progress: count(s => s.maxSameTitle, 3) },
  { id: 'echo-5',            group: 'community', name: 'Certified Banger', desc: 'One title recommended 5 times',      Icon: Zap,            accent: '#facc15', progress: count(s => s.maxSameTitle, 5) },

  // ── Special — profile, time & odd moments ──
  { id: 'profile-complete', group: 'special', name: 'Face to the Name', desc: 'Add a photo and bio to your profile',      Icon: UserCheck,    accent: '#c084fc', progress: flag(s => s.profileComplete) },
  { id: 'connected',        group: 'special', name: 'Plugged In',       desc: 'Link a social account',                    Icon: Link2,        accent: '#38bdf8', progress: count(s => s.socialCount, 1) },
  { id: 'taste-full',       group: 'special', name: 'Taste Architect',  desc: 'Pick favorite genres in every category',   Icon: Palette,      accent: '#fb923c', progress: flag(s => s.tasteFull) },
  { id: 'marathon-day',     group: 'special', name: 'Big Day',          desc: 'Receive 10 recommendations in one day',    Icon: CalendarDays, accent: '#f472b6', progress: count(s => s.maxRecsInDay, 10) },
  { id: 'night-owl',        group: 'special', name: 'Night Owl',        desc: 'A rec arrives in the dead of night',       Icon: Moon,         accent: '#818cf8', progress: flag(s => s.hasNightRec) },
  { id: 'member-1y',        group: 'special', name: 'Anniversary',      desc: 'One year on Recommendly',                  Icon: Cake,         accent: '#fbbf24', progress: count(s => s.accountAgeDays, 365) },
  { id: 'founding',         group: 'special', name: 'Founding Member',  desc: 'Joined during the beta',                   Icon: Medal,        accent: '#f59e0b', progress: flag(s => s.joinedBeta) },
]

export const BADGE_BY_ID = Object.fromEntries(BADGES.map(b => [b.id, b])) as Record<string, BadgeDef>

export function computeBadgeStats(profile: Profile, lists: RecommendationList[]): BadgeStats {
  const recs = lists.flatMap(l => l.recommendations ?? [])

  const recsByCategory: Record<Category, number> = { movies: 0, series: 0, books: 0, music: 0, games: 0, podcasts: 0, places: 0 }
  let maxListRecs = 0
  for (const l of lists) {
    const n = l.recommendations?.length ?? 0
    recsByCategory[l.category] += n
    if (n > maxListRecs) maxListRecs = n
  }

  const recommenders = new Set(
    recs.map(r => r.recommender_name?.trim().toLowerCase()).filter((n): n is string => !!n)
  )

  // Same title recommended repeatedly (across all lists)
  const groupSizes = new Map<string, number>()
  for (const r of recs) {
    const k = recGroupKey(r)
    groupSizes.set(k, (groupSizes.get(k) ?? 0) + 1)
  }
  const maxSameTitle = Math.max(0, ...groupSizes.values())

  // Busiest day
  const perDay = new Map<string, number>()
  for (const r of recs) {
    const d = r.created_at.slice(0, 10)
    perDay.set(d, (perDay.get(d) ?? 0) + 1)
  }
  const maxRecsInDay = Math.max(0, ...perDay.values())

  // 00:00–03:59 UTC ≈ deep night in Central Europe
  const hasNightRec = recs.some(r => new Date(r.created_at).getUTCHours() < 4)

  const fav = profile.favorites
  const tasteFull = !!fav
    && (fav.movie_genres?.length ?? 0) > 0
    && (fav.series_genres?.length ?? 0) > 0
    && (fav.music_genres?.length ?? 0) > 0
    && (fav.book_genres?.length ?? 0) > 0

  const social = profile.social_links
  const socialCount = [social?.twitter, social?.instagram, social?.github, social?.website]
    .filter(v => !!v?.trim()).length

  const createdAt = Date.parse(profile.created_at)
  const accountAgeDays = Number.isFinite(createdAt)
    ? Math.floor((Date.now() - createdAt) / 86_400_000)
    : 0

  const newCount = recs.filter(r => r.status === 'new').length

  return {
    recsTotal: recs.length,
    recsByCategory,
    ratedCount: recs.filter(r => r.rating).length,
    fiveHeartCount: recs.filter(r => r.rating === 5).length,
    seenCount: recs.filter(r => r.status !== 'new').length,
    userNoteCount: recs.filter(r => r.user_note?.trim()).length,
    notesReceivedCount: recs.filter(r => r.recommender_note?.trim()).length,
    listCount: lists.length,
    categoryCount: new Set(lists.map(l => l.category)).size,
    maxListRecs,
    uniqueRecommenders: recommenders.size,
    maxSameTitle,
    maxRecsInDay,
    hasNightRec,
    inboxZero: recs.length >= 20 && newCount === 0,
    profileComplete: !!profile.avatar_url && !!profile.bio?.trim(),
    socialCount,
    tasteFull,
    accountAgeDays,
    joinedBeta: Number.isFinite(createdAt) && createdAt < BETA_CUTOFF,
  }
}

export function isEarned(badge: BadgeDef, stats: BadgeStats): boolean {
  const p = badge.progress(stats)
  return p.current >= p.target
}

export function earnedIds(stats: BadgeStats): string[] {
  return BADGES.filter(b => isEarned(b, stats)).map(b => b.id)
}

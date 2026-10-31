import {
  Inbox, Flame, Rocket, Crown, Trophy, Gem, Landmark,
  Film, Tv, BookOpen, Music, Gamepad2, Podcast, MapPin,
  FolderPlus, Layers, Sparkles, Library, HeartHandshake, Eye, CheckCheck, MailCheck, PenLine,
  Users, Megaphone, Building2, MessagesSquare, Repeat, Zap,
  UserCheck, Link2, Palette, Cake, Medal, CalendarDays, Moon,
  Sprout, TrendingUp, Boxes, Archive, Globe2,
  Clapperboard, Popcorn, Bookmark, Headphones, Joystick, Mic, Compass,
  Star, MonitorPlay, Glasses, Disc3, Dices, Radio, Map as MapIcon,
  Award, Activity, ScrollText, Speaker, Swords, Rss, Plane,
  Shapes, Target, Wand2,
  ThumbsUp, Scale, Smile, HeartPulse, ThumbsDown, BadgeCheck, ClipboardCheck, Bot,
  Feather, Quote, BookMarked, GitBranch, Castle, Leaf, TreePine, Mountain,
  UserPlus, Handshake, Mailbox, FileText,
  Clock, Gauge, Sunrise, Coffee, Gift, Snowflake, History, Hourglass,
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
  categoriesWithRecs: number
  ratedCount: number
  /** Straight 10.0s given. The id behind it is still five-hearts-*, because
   *  badge ids are persisted and constrained in the database. */
  perfectCount: number
  hasHarshScore: boolean
  seenCount: number
  userNoteCount: number
  notesReceivedCount: number
  hasLongNoteReceived: boolean
  listCount: number
  categoryCount: number
  maxListRecs: number
  uniqueRecommenders: number
  maxSameTitle: number
  maxRecsInDay: number
  recStreakDays: number
  activeMonths: number
  hasNightRec: boolean
  hasEarlyRec: boolean
  hasWeekendRec: boolean
  hasBirthdayRec: boolean
  hasHolidayRec: boolean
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
const cat = (c: Category, target: number) => count(s => s.recsByCategory[c], target)

const BADGE_DEFS: BadgeDef[] = [
  // ── Inbox milestones — recommendations received ──
  { id: 'first-rec', group: 'inbox', name: 'First Taste',           desc: 'Receive your first recommendation', Icon: Inbox,      accent: '#60a5fa', progress: count(s => s.recsTotal, 1) },
  { id: 'recs-5',    group: 'inbox', name: 'Getting Around',        desc: 'Receive 5 recommendations',         Icon: Sprout,     accent: '#4ade80', progress: count(s => s.recsTotal, 5) },
  { id: 'recs-10',   group: 'inbox', name: 'Word Spreads',          desc: 'Receive 10 recommendations',        Icon: Flame,      accent: '#818cf8', progress: count(s => s.recsTotal, 10) },
  { id: 'recs-25',   group: 'inbox', name: 'Crowd Favorite',        desc: 'Receive 25 recommendations',        Icon: Rocket,     accent: '#a78bfa', progress: count(s => s.recsTotal, 25) },
  { id: 'recs-50',   group: 'inbox', name: 'Tastemaker',            desc: 'Receive 50 recommendations',        Icon: Crown,      accent: '#f59e0b', progress: count(s => s.recsTotal, 50) },
  { id: 'recs-75',   group: 'inbox', name: 'Hot Inbox',             desc: 'Receive 75 recommendations',        Icon: TrendingUp, accent: '#fb923c', progress: count(s => s.recsTotal, 75) },
  { id: 'recs-100',  group: 'inbox', name: 'Century Club',          desc: 'Receive 100 recommendations',       Icon: Trophy,     accent: '#fbbf24', progress: count(s => s.recsTotal, 100) },
  { id: 'recs-150',  group: 'inbox', name: 'Serious Collection',    desc: 'Receive 150 recommendations',       Icon: Boxes,      accent: '#a78bfa', progress: count(s => s.recsTotal, 150) },
  { id: 'recs-250',  group: 'inbox', name: 'Vault Keeper',          desc: 'Receive 250 recommendations',       Icon: Gem,        accent: '#f472b6', progress: count(s => s.recsTotal, 250) },
  { id: 'recs-350',  group: 'inbox', name: 'The Archive',           desc: 'Receive 350 recommendations',       Icon: Archive,    accent: '#e879f9', progress: count(s => s.recsTotal, 350) },
  { id: 'recs-500',  group: 'inbox', name: 'Library of Alexandria', desc: 'Receive 500 recommendations',       Icon: Landmark,   accent: '#fb7185', progress: count(s => s.recsTotal, 500) },
  { id: 'recs-750',  group: 'inbox', name: 'Grand Vault',           desc: 'Receive 750 recommendations',       Icon: Globe2,     accent: '#fbbf24', progress: count(s => s.recsTotal, 750) },

  // ── Collections — depth per category ──
  // First rec in each shelf
  { id: 'movies-1',   group: 'collections', name: 'Opening Night',  desc: 'Receive your first movie rec',    Icon: Clapperboard, accent: '#3b82f6', progress: cat('movies', 1) },
  { id: 'series-1',   group: 'collections', name: 'Pilot Episode',  desc: 'Receive your first series rec',   Icon: Popcorn,      accent: '#a78bfa', progress: cat('series', 1) },
  { id: 'books-1',    group: 'collections', name: 'First Chapter',  desc: 'Receive your first book rec',     Icon: Bookmark,     accent: '#f97316', progress: cat('books', 1) },
  { id: 'music-1',    group: 'collections', name: 'First Note',     desc: 'Receive your first music rec',    Icon: Headphones,   accent: '#22c55e', progress: cat('music', 1) },
  { id: 'games-1',    group: 'collections', name: 'Press Start',    desc: 'Receive your first game rec',     Icon: Joystick,     accent: '#ef4444', progress: cat('games', 1) },
  { id: 'podcasts-1', group: 'collections', name: 'Episode One',    desc: 'Receive your first podcast rec',  Icon: Mic,          accent: '#06b6d4', progress: cat('podcasts', 1) },
  { id: 'places-1',   group: 'collections', name: 'First Stop',     desc: 'Receive your first place rec',    Icon: Compass,      accent: '#ec4899', progress: cat('places', 1) },
  // 10 per shelf
  { id: 'movies-10',   group: 'collections', name: 'Movie Buff',       desc: 'Receive 10 movie recommendations',   Icon: Star,        accent: '#3b82f6', progress: cat('movies', 10) },
  { id: 'series-10',   group: 'collections', name: 'Season Regular',   desc: 'Receive 10 series recommendations',  Icon: MonitorPlay, accent: '#a78bfa', progress: cat('series', 10) },
  { id: 'books-10',    group: 'collections', name: 'Page Turner',      desc: 'Receive 10 book recommendations',    Icon: Glasses,     accent: '#f97316', progress: cat('books', 10) },
  { id: 'music-10',    group: 'collections', name: 'Playlist Builder', desc: 'Receive 10 music recommendations',   Icon: Disc3,       accent: '#22c55e', progress: cat('music', 10) },
  { id: 'games-10',    group: 'collections', name: 'Co-op Partner',    desc: 'Receive 10 game recommendations',    Icon: Dices,       accent: '#ef4444', progress: cat('games', 10) },
  { id: 'podcasts-10', group: 'collections', name: 'Subscriber',       desc: 'Receive 10 podcast recommendations', Icon: Radio,       accent: '#06b6d4', progress: cat('podcasts', 10) },
  { id: 'places-10',   group: 'collections', name: 'Explorer',         desc: 'Receive 10 place recommendations',   Icon: MapIcon,     accent: '#ec4899', progress: cat('places', 10) },
  // 25 per shelf (the original tier)
  { id: 'movies-25',   group: 'collections', name: 'Cinephile',     desc: 'Receive 25 movie recommendations',   Icon: Film,     accent: '#3b82f6', progress: cat('movies', 25) },
  { id: 'series-25',   group: 'collections', name: 'Binge Curator', desc: 'Receive 25 series recommendations',  Icon: Tv,       accent: '#a78bfa', progress: cat('series', 25) },
  { id: 'books-25',    group: 'collections', name: 'Bookworm',      desc: 'Receive 25 book recommendations',    Icon: BookOpen, accent: '#f97316', progress: cat('books', 25) },
  { id: 'music-25',    group: 'collections', name: 'Golden Ear',    desc: 'Receive 25 music recommendations',   Icon: Music,    accent: '#22c55e', progress: cat('music', 25) },
  { id: 'games-25',    group: 'collections', name: 'Player One',    desc: 'Receive 25 game recommendations',    Icon: Gamepad2, accent: '#EF4444', progress: cat('games', 25) },
  { id: 'podcasts-25', group: 'collections', name: 'All Ears',      desc: 'Receive 25 podcast recommendations', Icon: Podcast,  accent: '#06B6D4', progress: cat('podcasts', 25) },
  { id: 'places-25',   group: 'collections', name: 'Globetrotter',  desc: 'Receive 25 place recommendations',   Icon: MapPin,   accent: '#EC4899', progress: cat('places', 25) },
  // 50 per shelf
  { id: 'movies-50',   group: 'collections', name: 'Film Festival',    desc: 'Receive 50 movie recommendations',   Icon: Award,      accent: '#3b82f6', progress: cat('movies', 50) },
  { id: 'series-50',   group: 'collections', name: 'Marathon Runner',  desc: 'Receive 50 series recommendations',  Icon: Activity,   accent: '#a78bfa', progress: cat('series', 50) },
  { id: 'books-50',    group: 'collections', name: 'Home Library',     desc: 'Receive 50 book recommendations',    Icon: ScrollText, accent: '#f97316', progress: cat('books', 50) },
  { id: 'music-50',    group: 'collections', name: 'Record Store',     desc: 'Receive 50 music recommendations',   Icon: Speaker,    accent: '#22c55e', progress: cat('music', 50) },
  { id: 'games-50',    group: 'collections', name: 'Achievement Hunter', desc: 'Receive 50 game recommendations',  Icon: Swords,     accent: '#ef4444', progress: cat('games', 50) },
  { id: 'podcasts-50', group: 'collections', name: 'Airwaves Addict',  desc: 'Receive 50 podcast recommendations', Icon: Rss,        accent: '#06b6d4', progress: cat('podcasts', 50) },
  { id: 'places-50',   group: 'collections', name: 'World Tour',       desc: 'Receive 50 place recommendations',   Icon: Plane,      accent: '#ec4899', progress: cat('places', 50) },
  // Breadth across shelves
  { id: 'cats-recs-3', group: 'collections', name: 'Triple Threat',    desc: 'Receive recs in 3 different categories',   Icon: Shapes, accent: '#38bdf8', progress: count(s => s.categoriesWithRecs, 3) },
  { id: 'cats-recs-5', group: 'collections', name: 'Pentathlon',       desc: 'Receive recs in 5 different categories',   Icon: Target, accent: '#e879f9', progress: count(s => s.categoriesWithRecs, 5) },
  { id: 'cats-recs-7', group: 'collections', name: 'Renaissance Soul', desc: 'Receive recs in all 7 categories',         Icon: Wand2,  accent: '#fbbf24', progress: count(s => s.categoriesWithRecs, 7) },

  // ── Curator — what you do with your inbox ──
  { id: 'first-list',     group: 'curator', name: 'Open for Business',   desc: 'Create your first list',              Icon: FolderPlus,  accent: '#38bdf8', progress: count(s => s.listCount, 1) },
  { id: 'lists-3',        group: 'curator', name: 'Branching Out',       desc: 'Have 3 lists at once',                Icon: GitBranch,   accent: '#38bdf8', progress: count(s => s.listCount, 3) },
  { id: 'lists-6',        group: 'curator', name: 'Portfolio',           desc: 'Have 6 lists at once',                Icon: Layers,      accent: '#818cf8', progress: count(s => s.listCount, 6) },
  { id: 'lists-10',       group: 'curator', name: 'Empire Builder',      desc: 'Have 10 lists at once',               Icon: Castle,      accent: '#818cf8', progress: count(s => s.listCount, 10) },
  { id: 'all-categories', group: 'curator', name: 'Full Spectrum',       desc: 'Have lists in 4 different categories', Icon: Sparkles,   accent: '#22c55e', progress: count(s => s.categoryCount, 4) },
  { id: 'deep-list-10',   group: 'curator', name: 'Taking Root',         desc: 'Grow one list to 10 recommendations',  Icon: Leaf,       accent: '#4ade80', progress: count(s => s.maxListRecs, 10) },
  { id: 'deep-list-25',   group: 'curator', name: 'Growing Strong',      desc: 'Grow one list to 25 recommendations',  Icon: TreePine,   accent: '#22c55e', progress: count(s => s.maxListRecs, 25) },
  { id: 'deep-list-50',   group: 'curator', name: 'Deep Library',        desc: 'Grow one list to 50 recommendations',  Icon: Library,    accent: '#c084fc', progress: count(s => s.maxListRecs, 50) },
  { id: 'deep-list-100',  group: 'curator', name: 'Monument',            desc: 'Grow one list to 100 recommendations', Icon: Mountain,   accent: '#c084fc', progress: count(s => s.maxListRecs, 100) },
  { id: 'ratings-10',     group: 'curator', name: 'The Critic',          desc: 'Score 10 recommendations',            Icon: Gauge,          accent: '#fb7185', progress: count(s => s.ratedCount, 10) },
  { id: 'ratings-25',     group: 'curator', name: 'Sharp Tongue',        desc: 'Score 25 recommendations',             Icon: ThumbsUp,       accent: '#fb7185', progress: count(s => s.ratedCount, 25) },
  { id: 'ratings-50',     group: 'curator', name: 'Head Judge',          desc: 'Score 50 recommendations',             Icon: HeartHandshake, accent: '#f472b6', progress: count(s => s.ratedCount, 50) },
  { id: 'ratings-100',    group: 'curator', name: 'Grand Jury',          desc: 'Score 100 recommendations',            Icon: Scale,          accent: '#f472b6', progress: count(s => s.ratedCount, 100) },
  { id: 'five-hearts-10', group: 'curator', name: 'Perfect Ten',         desc: 'Give a straight 10.0 ten times',      Icon: Gauge,      accent: '#fbbf24', progress: count(s => s.perfectCount, 10) },
  { id: 'five-hearts-25', group: 'curator', name: 'Easily Impressed',    desc: 'Give a straight 10.0 twenty-five times', Icon: Smile,   accent: '#fbbf24', progress: count(s => s.perfectCount, 25) },
  { id: 'five-hearts-50', group: 'curator', name: 'Ten Out of Ten',      desc: 'Give a straight 10.0 fifty times',    Icon: HeartPulse, accent: '#fb7185', progress: count(s => s.perfectCount, 50) },
  { id: 'one-heart',      group: 'curator', name: 'Brutally Honest',     desc: 'Score something under 2, someone had to say it', Icon: ThumbsDown, accent: '#94a3b8', progress: flag(s => s.hasHarshScore) },
  { id: 'seen-10',        group: 'curator', name: 'Homework Done',       desc: 'Mark 10 recommendations as seen',     Icon: BadgeCheck,     accent: '#4ade80', progress: count(s => s.seenCount, 10) },
  { id: 'seen-25',        group: 'curator', name: 'Completionist',       desc: 'Mark 25 recommendations as seen',     Icon: Eye,            accent: '#4ade80', progress: count(s => s.seenCount, 25) },
  { id: 'seen-50',        group: 'curator', name: 'On Top of It',        desc: 'Mark 50 recommendations as seen',     Icon: ClipboardCheck, accent: '#34d399', progress: count(s => s.seenCount, 50) },
  { id: 'seen-100',       group: 'curator', name: 'Nothing Left Unseen', desc: 'Mark 100 recommendations as seen',    Icon: CheckCheck,     accent: '#34d399', progress: count(s => s.seenCount, 100) },
  { id: 'seen-250',       group: 'curator', name: 'The Machine',         desc: 'Mark 250 recommendations as seen',    Icon: Bot,            accent: '#2dd4bf', progress: count(s => s.seenCount, 250) },
  { id: 'inbox-zero',     group: 'curator', name: 'Inbox Zero',          desc: 'Catch up on every rec (20+ received)', Icon: MailCheck,     accent: '#2dd4bf', progress: flag(s => s.inboxZero) },
  { id: 'notes-3',        group: 'curator', name: 'First Impressions',   desc: 'Write 3 notes of your own',           Icon: Feather,    accent: '#94a3b8', progress: count(s => s.userNoteCount, 3) },
  { id: 'notes-10',       group: 'curator', name: 'Diarist',             desc: 'Write 10 notes of your own',          Icon: PenLine,    accent: '#94a3b8', progress: count(s => s.userNoteCount, 10) },
  { id: 'notes-25',       group: 'curator', name: 'Margin Writer',       desc: 'Write 25 notes of your own',          Icon: Quote,      accent: '#c084fc', progress: count(s => s.userNoteCount, 25) },
  { id: 'notes-50',       group: 'curator', name: 'Memoirist',           desc: 'Write 50 notes of your own',          Icon: BookMarked, accent: '#a78bfa', progress: count(s => s.userNoteCount, 50) },

  // ── Community — the people behind the recs ──
  { id: 'friends-2',         group: 'community', name: 'It Takes Two',      desc: 'Get recs from 2 different people',    Icon: UserPlus,       accent: '#2dd4bf', progress: count(s => s.uniqueRecommenders, 2) },
  { id: 'friends-5',         group: 'community', name: 'Inner Circle',      desc: 'Get recs from 5 different people',    Icon: Users,          accent: '#2dd4bf', progress: count(s => s.uniqueRecommenders, 5) },
  { id: 'friends-10',        group: 'community', name: 'Popular',           desc: 'Get recs from 10 different people',   Icon: Handshake,      accent: '#60a5fa', progress: count(s => s.uniqueRecommenders, 10) },
  { id: 'friends-15',        group: 'community', name: 'Talk of the Town',  desc: 'Get recs from 15 different people',   Icon: Megaphone,      accent: '#e879f9', progress: count(s => s.uniqueRecommenders, 15) },
  { id: 'friends-30',        group: 'community', name: 'The Mayor',         desc: 'Get recs from 30 different people',   Icon: Building2,      accent: '#f59e0b', progress: count(s => s.uniqueRecommenders, 30) },
  { id: 'friends-50',        group: 'community', name: 'Local Legend',      desc: 'Get recs from 50 different people',   Icon: Crown,          accent: '#f59e0b', progress: count(s => s.uniqueRecommenders, 50) },
  { id: 'friends-100',       group: 'community', name: 'Household Name',    desc: 'Get recs from 100 different people',  Icon: Globe2,         accent: '#fbbf24', progress: count(s => s.uniqueRecommenders, 100) },
  { id: 'notes-received-5',  group: 'community', name: 'Little Notes',      desc: 'Receive 5 recs with personal notes',   Icon: MessagesSquare, accent: '#60a5fa', progress: count(s => s.notesReceivedCount, 5) },
  { id: 'notes-received-25', group: 'community', name: 'Pen Pals',          desc: 'Receive 25 recs with personal notes',  Icon: MessagesSquare, accent: '#60a5fa', progress: count(s => s.notesReceivedCount, 25) },
  { id: 'notes-received-50', group: 'community', name: 'Mailbox Full',      desc: 'Receive 50 recs with personal notes',  Icon: Mailbox,        accent: '#a78bfa', progress: count(s => s.notesReceivedCount, 50) },
  { id: 'notes-received-100', group: 'community', name: 'Novel of Letters', desc: 'Receive 100 recs with personal notes', Icon: ScrollText,     accent: '#f472b6', progress: count(s => s.notesReceivedCount, 100) },
  { id: 'long-note',         group: 'community', name: 'Essay Received',    desc: 'Someone wrote you a note of 150+ characters', Icon: FileText, accent: '#94a3b8', progress: flag(s => s.hasLongNoteReceived) },
  { id: 'echo-3',            group: 'community', name: 'Echo Chamber',      desc: 'One title recommended 3 times',       Icon: Repeat,         accent: '#a78bfa', progress: count(s => s.maxSameTitle, 3) },
  { id: 'echo-5',            group: 'community', name: 'Certified Banger',  desc: 'One title recommended 5 times',       Icon: Zap,            accent: '#facc15', progress: count(s => s.maxSameTitle, 5) },
  { id: 'echo-7',            group: 'community', name: 'Broken Record',     desc: 'One title recommended 7 times',       Icon: Repeat,         accent: '#c084fc', progress: count(s => s.maxSameTitle, 7) },
  { id: 'echo-10',           group: 'community', name: 'Cultural Moment',   desc: 'One title recommended 10 times',      Icon: Zap,            accent: '#fbbf24', progress: count(s => s.maxSameTitle, 10) },

  // ── Special — profile, time & odd moments ──
  { id: 'profile-complete', group: 'special', name: 'Face to the Name', desc: 'Add a photo and bio to your profile',      Icon: UserCheck,    accent: '#c084fc', progress: flag(s => s.profileComplete) },
  { id: 'connected',        group: 'special', name: 'Plugged In',       desc: 'Link a social account',                    Icon: Link2,        accent: '#38bdf8', progress: count(s => s.socialCount, 1) },
  { id: 'social-all',       group: 'special', name: 'Fully Wired',      desc: 'Link all four social accounts',            Icon: Link2,        accent: '#818cf8', progress: count(s => s.socialCount, 4) },
  { id: 'taste-full',       group: 'special', name: 'Taste Architect',  desc: 'Pick favorite genres in every category',   Icon: Palette,      accent: '#fb923c', progress: flag(s => s.tasteFull) },
  { id: 'day-5',            group: 'special', name: 'Busy Afternoon',   desc: 'Receive 5 recommendations in one day',     Icon: Clock,        accent: '#f472b6', progress: count(s => s.maxRecsInDay, 5) },
  { id: 'marathon-day',     group: 'special', name: 'Big Day',          desc: 'Receive 10 recommendations in one day',    Icon: CalendarDays, accent: '#f472b6', progress: count(s => s.maxRecsInDay, 10) },
  { id: 'day-20',           group: 'special', name: 'Viral Moment',     desc: 'Receive 20 recommendations in one day',    Icon: TrendingUp,   accent: '#fb923c', progress: count(s => s.maxRecsInDay, 20) },
  { id: 'day-50',           group: 'special', name: 'Stress Test',      desc: 'Receive 50 recommendations in one day',    Icon: Gauge,        accent: '#ef4444', progress: count(s => s.maxRecsInDay, 50) },
  { id: 'streak-7',         group: 'special', name: 'Week on Fire',     desc: 'Recs arrive 7 days in a row',              Icon: Flame,        accent: '#fb923c', progress: count(s => s.recStreakDays, 7) },
  { id: 'streak-14',        group: 'special', name: 'Fortnight Flow',   desc: 'Recs arrive 14 days in a row',             Icon: CalendarDays, accent: '#f59e0b', progress: count(s => s.recStreakDays, 14) },
  { id: 'months-6',         group: 'special', name: 'The Regular',      desc: 'Recs arrive in 6 different months',        Icon: History,      accent: '#818cf8', progress: count(s => s.activeMonths, 6) },
  { id: 'months-12',        group: 'special', name: 'Year-Round',       desc: 'Recs arrive in 12 different months',       Icon: CalendarDays, accent: '#a78bfa', progress: count(s => s.activeMonths, 12) },
  { id: 'night-owl',        group: 'special', name: 'Night Owl',        desc: 'A rec arrives in the dead of night',       Icon: Moon,         accent: '#818cf8', progress: flag(s => s.hasNightRec) },
  { id: 'early-bird',       group: 'special', name: 'Early Bird',       desc: 'A rec arrives at the crack of dawn',       Icon: Sunrise,      accent: '#fbbf24', progress: flag(s => s.hasEarlyRec) },
  { id: 'weekend-rec',      group: 'special', name: 'Weekend Vibes',    desc: 'A rec arrives on a weekend',               Icon: Coffee,       accent: '#f97316', progress: flag(s => s.hasWeekendRec) },
  { id: 'birthday-rec',     group: 'special', name: 'Birthday Gift',    desc: 'A rec arrives on your birthday',           Icon: Gift,         accent: '#ec4899', progress: flag(s => s.hasBirthdayRec) },
  { id: 'holiday-rec',      group: 'special', name: 'Under the Tree',   desc: 'A rec arrives during the holidays',        Icon: Snowflake,    accent: '#38bdf8', progress: flag(s => s.hasHolidayRec) },
  { id: 'member-30d',       group: 'special', name: 'First Month',      desc: '30 days on Recommendly',                   Icon: Sprout,       accent: '#4ade80', progress: count(s => s.accountAgeDays, 30) },
  { id: 'member-100d',      group: 'special', name: 'Hundred Days',     desc: '100 days on Recommendly',                  Icon: Hourglass,    accent: '#c084fc', progress: count(s => s.accountAgeDays, 100) },
  { id: 'member-1y',        group: 'special', name: 'Anniversary',      desc: 'One year on Recommendly',                  Icon: Cake,         accent: '#fbbf24', progress: count(s => s.accountAgeDays, 365) },
  { id: 'member-2y',        group: 'special', name: 'Old Guard',        desc: 'Two years on Recommendly',                 Icon: Medal,        accent: '#f59e0b', progress: count(s => s.accountAgeDays, 730) },
  { id: 'founding',         group: 'special', name: 'Founding Member',  desc: 'Joined during the beta',                   Icon: Medal,        accent: '#f59e0b', progress: flag(s => s.joinedBeta) },
]

/** The hues above were picked against the old dark page, and most of them
 *  (amber, mint, sky) sit under 2:1 on paper. Mixing each toward --ink pulls
 *  it darker in light mode and lighter in dark, so every badge keeps its
 *  identity and clears 3:1 in both themes without a second palette. */
export const BADGES: BadgeDef[] = BADGE_DEFS.map(b => ({
  ...b,
  accent: `color-mix(in oklab, ${b.accent} 68%, var(--ink))`,
}))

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

  // Busiest day + longest daily streak + distinct active months
  const perDay = new Map<string, number>()
  for (const r of recs) {
    const d = r.created_at.slice(0, 10)
    perDay.set(d, (perDay.get(d) ?? 0) + 1)
  }
  const maxRecsInDay = Math.max(0, ...perDay.values())

  const days = [...perDay.keys()].sort()
  let recStreakDays = days.length > 0 ? 1 : 0
  let run = 1
  for (let i = 1; i < days.length; i++) {
    const gap = (Date.parse(days[i]) - Date.parse(days[i - 1])) / 86_400_000
    run = gap === 1 ? run + 1 : 1
    if (run > recStreakDays) recStreakDays = run
  }
  const activeMonths = new Set(recs.map(r => r.created_at.slice(0, 7))).size

  // 00:00–03:59 UTC ≈ deep night, 04:00–06:59 UTC ≈ early morning in Central Europe
  const hasNightRec = recs.some(r => new Date(r.created_at).getUTCHours() < 4)
  const hasEarlyRec = recs.some(r => {
    const h = new Date(r.created_at).getUTCHours()
    return h >= 4 && h < 7
  })
  const hasWeekendRec = recs.some(r => {
    const d = new Date(r.created_at).getUTCDay()
    return d === 0 || d === 6
  })

  const birthMd = profile.birth_date?.slice(5, 10)
  const hasBirthdayRec = !!birthMd && recs.some(r => r.created_at.slice(5, 10) === birthMd)

  const HOLIDAYS = new Set(['12-24', '12-25', '12-26', '12-31', '01-01'])
  const hasHolidayRec = recs.some(r => HOLIDAYS.has(r.created_at.slice(5, 10)))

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
    categoriesWithRecs: Object.values(recsByCategory).filter(n => n > 0).length,
    ratedCount: recs.filter(r => r.rating).length,
    perfectCount: recs.filter(r => r.rating === 10).length,
    hasHarshScore: recs.some(r => r.rating !== null && r.rating !== undefined && r.rating < 2),
    seenCount: recs.filter(r => r.status !== 'new').length,
    userNoteCount: recs.filter(r => r.user_note?.trim()).length,
    notesReceivedCount: recs.filter(r => r.recommender_note?.trim()).length,
    hasLongNoteReceived: recs.some(r => (r.recommender_note?.trim().length ?? 0) >= 150),
    listCount: lists.length,
    categoryCount: new Set(lists.map(l => l.category)).size,
    maxListRecs,
    uniqueRecommenders: recommenders.size,
    maxSameTitle,
    maxRecsInDay,
    recStreakDays,
    activeMonths,
    hasNightRec,
    hasEarlyRec,
    hasWeekendRec,
    hasBirthdayRec,
    hasHolidayRec,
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

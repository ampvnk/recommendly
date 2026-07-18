import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Film, Tv, BookOpen, Music, Gamepad2, Podcast, MapPin } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import type { RecommendationList, Profile, Category } from '@/types'
import RecommendForm from './RecommendForm'
import BetaBadge from '@/components/ui/BetaBadge'
import MiniFooter from '@/components/MiniFooter'

// Per-category visual config — vivid accents, calm backgrounds
const CAT_BG: Record<Category, {
  blobA: string; blobB: string
  accent: string; ring: string; iconBg: string; label: string
}> = {
  movies: {
    blobA: 'rgba(37,99,235,0.25)',
    blobB: 'rgba(29,78,216,0.18)',
    accent: '#3B82F6',
    ring: 'rgba(59,130,246,0.20)',
    iconBg: 'rgba(37,99,235,0.15)',
    label: 'Movies',
  },
  series: {
    blobA: 'rgba(124,58,237,0.25)',
    blobB: 'rgba(109,40,217,0.18)',
    accent: '#A78BFA',
    ring: 'rgba(167,139,250,0.20)',
    iconBg: 'rgba(124,58,237,0.15)',
    label: 'Series',
  },
  books: {
    blobA: 'rgba(234,88,12,0.22)',
    blobB: 'rgba(194,65,12,0.16)',
    accent: '#F97316',
    ring: 'rgba(249,115,22,0.20)',
    iconBg: 'rgba(234,88,12,0.15)',
    label: 'Books',
  },
  music: {
    blobA: 'rgba(22,163,74,0.22)',
    blobB: 'rgba(21,128,61,0.16)',
    accent: '#22C55E',
    ring: 'rgba(34,197,94,0.20)',
    iconBg: 'rgba(22,163,74,0.15)',
    label: 'Music',
  },
  games: {
    blobA: 'rgba(220,38,38,0.22)',
    blobB: 'rgba(185,28,28,0.16)',
    accent: '#EF4444',
    ring: 'rgba(239,68,68,0.20)',
    iconBg: 'rgba(220,38,38,0.15)',
    label: 'Games',
  },
  podcasts: {
    blobA: 'rgba(8,145,178,0.22)',
    blobB: 'rgba(14,116,144,0.16)',
    accent: '#06B6D4',
    ring: 'rgba(6,182,212,0.20)',
    iconBg: 'rgba(8,145,178,0.15)',
    label: 'Podcasts',
  },
  places: {
    blobA: 'rgba(219,39,119,0.22)',
    blobB: 'rgba(190,24,93,0.16)',
    accent: '#EC4899',
    ring: 'rgba(236,72,153,0.20)',
    iconBg: 'rgba(219,39,119,0.15)',
    label: 'Places',
  },
}

const CAT_ICON: Record<Category, React.ElementType> = {
  movies: Film, series: Tv, books: BookOpen, music: Music,
  games: Gamepad2, podcasts: Podcast, places: MapPin,
}

// Share-token pages stay out of search engines, but chat/social link
// previews still deserve a proper title + description.
export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params
  const noindex = { robots: { index: false, follow: false } }
  try {
    const supabase = await createClient()
    const { data: list } = await supabase
      .from('recommendation_lists')
      .select('title, description, user_id')
      .eq('token', token)
      .eq('is_public', true)
      .single()
    if (!list) return { title: 'List not found', ...noindex }

    const { data: owner } = await supabase
      .from('public_profiles')
      .select('username, display_name')
      .eq('id', list.user_id)
      .single()
    const name = owner?.display_name || owner?.username || 'a friend'

    return {
      title: `Recommend something to ${name}`,
      description: list.description
        ?? `${name} is collecting recommendations for “${list.title}”. Add yours — no account needed, takes 20 seconds.`,
      openGraph: {
        title: `Recommend something to ${name} · Recommendly`,
        description: list.description ?? `Add a pick to “${list.title}” — no account needed.`,
      },
      ...noindex,
    }
  } catch {
    return { title: 'Recommend', ...noindex }
  }
}

export default async function RecommendPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const supabase = await createClient()

  const { data: list } = await supabase
    .from('recommendation_lists')
    .select('*')
    .eq('token', token)
    .eq('is_public', true)
    .single()

  if (!list) notFound()

  const typedList = list as RecommendationList

  // Owner info via the safe public view (profiles table is no longer publicly readable)
  const { data: owner } = await supabase
    .from('public_profiles')
    .select('username, display_name, country')
    .eq('id', typedList.user_id)
    .single()

  const typedOwner = (owner ?? { username: '', display_name: null, country: 'US' }) as
    Pick<Profile, 'username' | 'display_name' | 'country'>

  const ownerCountry = typedOwner.country ?? 'US'
  const cfg = CAT_BG[typedList.category]
  const Icon = CAT_ICON[typedList.category]
  const ownerName = typedOwner.display_name || typedOwner.username

  return (
    <div className="relative min-h-screen flex flex-col px-4">

      {/* ── Background — static category-tinted blobs ── */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[20%] -left-[15%] w-[60%] h-[60%] rounded-full blur-[160px]"
          style={{ background: cfg.blobA }} />
        <div className="absolute bottom-[-20%] right-[-15%] w-[55%] h-[55%] rounded-full blur-[150px]"
          style={{ background: cfg.blobB }} />
        <div className="absolute top-[35%] left-[45%] w-[35%] h-[35%] rounded-full blur-[130px]"
          style={{ background: 'rgba(124,58,237,0.08)' }} />
      </div>

      {/* ── Mini navbar ── */}
      <header className="relative z-20 flex justify-center pt-4">
        <nav className="frost flex items-center gap-2 px-4 py-2 rounded-full shadow-xl shadow-black/30">
          <Link href="/" className="flex items-center gap-2 group">
            <span className="w-5 h-5 rounded-md flex items-center justify-center text-white text-[10px] font-black transition-transform group-hover:scale-110 group-hover:-rotate-6 bg-brand">R</span>
            <span className="text-xs font-bold tracking-tight text-white">Recommendly</span>
            <BetaBadge />
          </Link>
        </nav>
      </header>

      {/* ── Content ── */}
      <main className="relative z-10 flex-1 flex items-center justify-center py-10">
        <div className="w-full max-w-md">

          {/* Header */}
          <div className="text-center mb-7">
            <div
              className="frost w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5"
              style={{ background: cfg.iconBg, borderColor: cfg.ring }}
            >
              <Icon className="w-7 h-7" style={{ color: cfg.accent }} />
            </div>

            <p className="text-slate-400 text-sm">
              <span className="text-white font-semibold">{ownerName}</span>
              {' '}is asking for a recommendation
            </p>
            <h1 className="font-black text-white tracking-tight mt-2 mb-3"
              style={{ fontSize: 'clamp(1.6rem, 5vw, 2.2rem)' }}>
              {typedList.title}
            </h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border"
              style={{ color: cfg.accent, background: cfg.iconBg, borderColor: cfg.ring }}>
              <Icon className="w-3 h-3" /> {cfg.label}
            </span>
            {typedList.description && (
              <p className="text-slate-300 text-sm mt-4 leading-relaxed max-w-sm mx-auto">
                "{typedList.description}"
              </p>
            )}
          </div>

          {/* Form card */}
          <div className="frost-strong rounded-3xl p-6 shadow-2xl shadow-black/50">
            <RecommendForm
              listId={typedList.id}
              category={typedList.category}
              ownerCountry={ownerCountry}
            />
          </div>

          <p className="text-center text-xs text-slate-600 mt-6">
            Want your own recommendation inbox?{' '}
            <Link href="/" className="font-semibold transition-colors hover:text-white"
              style={{ color: cfg.accent }}>
              Get yours →
            </Link>
          </p>
          <p className="text-center text-[10px] text-slate-700 mt-2">
            The name and note you submit are shared with the list owner ·{' '}
            <Link href="/privacy" className="underline hover:text-slate-400 transition-colors">Privacy</Link>
            {' · '}
            <a href={`mailto:support@rcmndly.com?subject=${encodeURIComponent(`Report list: ${token}`)}`}
              className="underline hover:text-slate-400 transition-colors">Report</a>
          </p>
        </div>
      </main>
      <MiniFooter />
    </div>
  )
}

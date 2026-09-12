import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Film, Tv, BookOpen, Music, Gamepad2, Podcast, MapPin } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import type { RecommendationList, Profile, Category } from '@/types'
import RecommendForm from './RecommendForm'
import Avatar from '@/components/ui/Avatar'
import SiteNav from '@/components/SiteNav'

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
        ?? `${name} is collecting recommendations for “${list.title}”. Add yours. No account needed, takes 20 seconds.`,
      openGraph: {
        type: 'website',
        siteName: 'Recommendly',
        url: `/r/${token}`,
        title: `Recommend something to ${name} · Recommendly`,
        description: list.description ?? `Add a pick to “${list.title}”. No account needed.`,
      },
      twitter: {
        card: 'summary_large_image',
        title: `Recommend something to ${name} · Recommendly`,
        description: list.description ?? `Add a pick to “${list.title}”. No account needed.`,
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
    .select('username, display_name, country, avatar_url')
    .eq('id', typedList.user_id)
    .single()

  const typedOwner = (owner ?? { username: '', display_name: null, country: 'US', avatar_url: null }) as
    Pick<Profile, 'username' | 'display_name' | 'country' | 'avatar_url'>

  // Signed-in visitor → prefill who's recommending (no typing needed)
  const { data: { user: viewerUser } } = await supabase.auth.getUser()
  let viewer: { name: string; username: string; avatarUrl: string | null; isOwner: boolean } | null = null
  if (viewerUser) {
    const { data: me } = await supabase
      .from('profiles')
      .select('username, display_name, avatar_url')
      .eq('id', viewerUser.id)
      .single()
    if (me) {
      viewer = {
        name: me.display_name || me.username,
        username: me.username,
        avatarUrl: me.avatar_url,
        isOwner: viewerUser.id === typedList.user_id,
      }
    }
  }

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
      <SiteNav />

      {/* ── Content — two columns on desktop so nothing needs scrolling ── */}
      <main className="relative z-10 flex-1 flex items-center justify-center py-3 lg:py-8">
        <div className="w-full max-w-5xl lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12 lg:items-center">

          {/* ── Left — who's asking. Photo beside the text on phones (wide,
               not tall), stacked above it on desktop. ── */}
          <div className="mb-5 lg:mb-0">
           <div className="flex items-center gap-4 lg:block">
            <div className="relative flex-shrink-0 lg:inline-block lg:mb-5">
              <div aria-hidden className="absolute -inset-3 rounded-full blur-2xl"
                style={{ background: cfg.iconBg }} />
              <div className="relative w-14 h-14 lg:w-24 lg:h-24 rounded-full overflow-hidden border-2 shadow-2xl shadow-black/50"
                style={{ borderColor: cfg.accent }}>
                <Avatar src={typedOwner.avatar_url} seed={typedOwner.username || 'user'} size={96}
                  className="w-full h-full object-cover" />
              </div>
              <span className="absolute -bottom-1 -right-1 w-6 h-6 lg:w-9 lg:h-9 rounded-full flex items-center justify-center border-2 shadow-lg"
                style={{ background: '#070c28', borderColor: cfg.accent }}>
                <Icon className="w-3 h-3 lg:w-4 lg:h-4" style={{ color: cfg.accent }} />
              </span>
            </div>

            <div className="min-w-0 flex-1">
            <h1 className="font-black text-white tracking-tight leading-[1.05]"
              style={{ fontSize: 'clamp(1.25rem, 4.2vw, 2.75rem)' }}>
              Recommend something to{' '}
              <span style={{ color: cfg.accent }}>{ownerName}</span>
            </h1>

            {/* The list itself */}
            <div className="frost inline-flex items-center gap-2.5 mt-3 lg:mt-5 pl-2.5 pr-4 py-1.5 rounded-xl"
              style={{ borderColor: cfg.ring }}>
              <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: cfg.iconBg }}>
                <Icon className="w-3 h-3" style={{ color: cfg.accent }} />
              </span>
              <span className="text-left min-w-0">
                <span className="block text-[9px] uppercase tracking-widest font-bold text-slate-500 leading-none">
                  {cfg.label} list
                </span>
                <span className="block text-[13px] font-bold text-white truncate mt-0.5">{typedList.title}</span>
              </span>
            </div>
            </div>
           </div>

            {/* Owner's note */}
            {typedList.description && (
              <div className="mt-3 lg:mt-5 mx-auto lg:mx-0 max-w-md rounded-xl px-4 py-3 border text-left"
                style={{ background: cfg.iconBg, borderColor: cfg.ring }}>
                <p className="text-slate-200 text-[13px] leading-relaxed italic">
                  &ldquo;{typedList.description}&rdquo;
                </p>
                <p className="text-[11px] text-slate-500 mt-1.5">{ownerName}</p>
              </div>
            )}

            {/* Upsell — sits in this column on desktop, saving vertical space */}
            <p className="hidden lg:block text-sm text-slate-500 mt-6">
              Want your own recommendation inbox?{' '}
              <Link href="/" className="font-bold transition-colors hover:text-white"
                style={{ color: cfg.accent }}>
                Get yours &rarr;
              </Link>
            </p>
          </div>

          {/* ── Right — the form ── */}
          <div>
            <div className="frost-strong rounded-3xl p-4 sm:p-6 shadow-2xl shadow-black/50">
              <RecommendForm
                listId={typedList.id}
                category={typedList.category}
                ownerCountry={ownerCountry}
                ownerName={ownerName}
                viewer={viewer}
              />
            </div>

            <div className="mt-2 text-center lg:text-left">
              <p className="lg:hidden text-[13px] text-slate-500">
                Want your own inbox?{' '}
                <Link href="/" className="font-bold transition-colors hover:text-white"
                  style={{ color: cfg.accent }}>
                  Get yours &rarr;
                </Link>
              </p>
              <p className="text-[10px] text-slate-700 leading-relaxed mt-1">
                Shared with {ownerName} &middot;{' '}
                <Link href="/privacy" className="underline hover:text-slate-400 transition-colors">Privacy</Link>
                {' · '}
                <Link href="/terms" className="underline hover:text-slate-400 transition-colors">Terms</Link>
                {' · '}
                <a href={`mailto:support@rcmndly.com?subject=${encodeURIComponent(`Report list: ${token}`)}`}
                  className="underline hover:text-slate-400 transition-colors">Report</a>
                <span className="hidden sm:inline"> &middot; Uses the TMDB API, not endorsed or certified by TMDB.</span>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

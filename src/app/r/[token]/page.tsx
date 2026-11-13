import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CategoryIconTile } from '@/components/ui/CategoryBadge'
import { createClient } from '@/lib/supabase/server'
import type { RecommendationList, Profile } from '@/types'
import { CATEGORY_META } from '@/lib/categories'
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '@/lib/social'
import RecommendForm from './RecommendForm'
import Avatar from '@/components/ui/Avatar'
import SiteNav from '@/components/SiteNav'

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
      title: `Send ${name} a recommendation`,
      description: list.description
        ?? `${name} is collecting recommendations for “${list.title}”. Add yours. No account needed, takes 20 seconds.`,
      openGraph: {
        type: 'website',
        siteName: 'Recommendly',
        url: `/r/${token}`,
        title: `Send ${name} a recommendation · Recommendly`,
        description: list.description ?? `Add a pick to “${list.title}”. No account needed.`,
      },
      twitter: {
        card: 'summary_large_image',
        title: `Send ${name} a recommendation · Recommendly`,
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
  const meta = CATEGORY_META[typedList.category]
  const ownerName = typedOwner.display_name || typedOwner.username

  // No horizontal padding on the wrapper: the nav is a child of it, and
  // padding there inset the bar's hairline 16px from each edge instead of
  // letting it span the viewport. It belongs to the content below.
  return (
    <div className="min-h-screen flex flex-col">
      <SiteNav />

      {/* ── Content — two columns on desktop so nothing needs scrolling ── */}
      <main className="flex-1 flex items-center justify-center px-4 py-3 lg:py-8">
        <div className="w-full max-w-5xl lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12 lg:items-center">

          {/* ── Left — who's asking. Photo beside the text on phones (wide,
               not tall), stacked above it on desktop. ── */}
          <div className="mb-5 lg:mb-0">
           <div className="flex items-center gap-4 lg:block">
            <div className="w-14 h-14 lg:w-24 lg:h-24 rounded-full overflow-hidden flex-shrink-0 border border-line lg:inline-block lg:mb-5">
              <Avatar src={typedOwner.avatar_url} seed={typedOwner.username || 'user'} size={96}
                className="w-full h-full object-cover" />
            </div>

            <div className="min-w-0 flex-1">
            <h1 className="font-display font-bold text-ink text-balance text-[26px] leading-[1.05] sm:text-[40px] sm:leading-[44px] lg:text-5xl lg:leading-[1]">
              Send {ownerName} a recommendation
            </h1>

            {/* The list itself */}
            <div className="inline-flex items-center gap-2.5 mt-3 lg:mt-5 pl-1.5 pr-4 py-1.5 rounded-full bg-surface border border-line">
              <CategoryIconTile category={typedList.category} size={28} />
              <span className="text-left min-w-0">
                <span className="block text-[15px] font-semibold text-ink truncate leading-tight">{typedList.title}</span>
                <span className="block font-mono text-[11px] text-ink-3 leading-tight">{meta.label} list</span>
              </span>
            </div>
            </div>
           </div>

            {/* Owner's note */}
            {typedList.description && (
              <div className="mt-3 lg:mt-5 mx-auto lg:mx-0 max-w-md rounded-ui px-4 py-3 bg-surface border border-line text-left">
                <p className="text-ink text-[15px] leading-[22px]">{typedList.description}</p>
                <p className="font-mono text-xs text-ink-3 mt-1.5">{ownerName}</p>
              </div>
            )}

            {/* Upsell — sits in this column on desktop, saving vertical space */}
            <p className="hidden lg:block text-sm text-ink-2 mt-6">
              Want your own recommendation inbox?{' '}
              <Link href="/" className="font-semibold text-ink underline underline-offset-4 decoration-line-firm hover:decoration-current">
                Get yours
              </Link>
            </p>
          </div>

          {/* ── Right — the form ── */}
          <div>
            <div className="bg-surface border border-line rounded-card p-4 sm:p-6">
              <RecommendForm
                listId={typedList.id}
                category={typedList.category}
                ownerCountry={ownerCountry}
                ownerName={ownerName}
                viewer={viewer}
              />
            </div>

            <div className="mt-2 text-center lg:text-left">
              <p className="lg:hidden text-[13px] text-ink-2">
                Want your own inbox?{' '}
                <Link href="/" className="font-semibold text-ink underline underline-offset-4 decoration-line-firm hover:decoration-current">
                  Get yours
                </Link>
              </p>
              <p className="text-[11px] text-ink-3 leading-relaxed mt-1">
                Shared with {ownerName} &middot;{' '}
                <Link href="/privacy" className="underline hover:text-ink-2 transition-colors">Privacy</Link>
                {' · '}
                <Link href="/terms" className="underline hover:text-ink-2 transition-colors">Terms</Link>
                {' · '}
                <a href={`mailto:support@rcmndly.com?subject=${encodeURIComponent(`Report list: ${token}`)}`}
                  className="underline hover:text-ink-2 transition-colors">Report</a>
                {' · '}
                <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"
                  className="underline hover:text-ink-2 transition-colors">@{INSTAGRAM_HANDLE}</a>
                <span className="hidden sm:inline"> &middot; Uses the TMDB API, not endorsed or certified by TMDB.</span>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import {
  Globe, ArrowRight, Inbox, Heart
} from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import XIcon from '@/components/ui/XIcon'
import { InstagramIcon, TikTokIcon, GitHubIcon } from '@/components/ui/BrandIcons'
import MiniFooter from '@/components/MiniFooter'
import { createClient } from '@/lib/supabase/server'
import type { RecommendationList, Recommendation, Profile, Category } from '@/types'
import { CATEGORY_META } from '@/lib/categories'
import { safeHttpUrl } from '@/lib/utils'
import { BADGES } from '@/lib/badges'
import { groupRecs } from '@/lib/recommendations'
import ProfileBadges from './ProfileBadges'
import SiteNav from '@/components/SiteNav'
import JsonLd from '@/components/JsonLd'

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params
  try {
    const supabase = await createClient()
    // profile_indexable needs migration 024. Selecting a column that does not
    // exist is a hard PostgREST error, not a null value, so fall back to the
    // legacy column set rather than letting the whole lookup fail.
    let { data: profile } = await supabase
      .from('public_profiles')
      .select('username, display_name, bio, profile_indexable')
      .eq('username', username)
      .single()
    if (!profile) {
      const legacy = await supabase
        .from('public_profiles')
        .select('username, display_name, bio')
        .eq('username', username)
        .single()
      profile = legacy.data as typeof profile
    }
    if (!profile) return { title: 'Profile not found', robots: { index: false } }

    const name = profile.display_name || profile.username
    // Opting out hides the page from search engines but keeps it reachable by
    // link — follow stays on so shared links still pass through normally.
    const indexable = profile.profile_indexable ?? true
    return {
      title: `${name} (@${profile.username})`,
      ...(indexable ? {} : { robots: { index: false, follow: true } }),
      description: profile.bio
        ?? `Recommend movies, series, books and music to ${name}. No account needed, takes 20 seconds.`,
      alternates: { canonical: `/u/${profile.username}` },
      openGraph: {
        type: 'profile',
        siteName: 'Recommendly',
        title: `${name} (@${profile.username}) · Recommendly`,
        description: profile.bio ?? `Recommend something to ${name}. No account needed.`,
        url: `/u/${profile.username}`,
      },
      twitter: {
        card: 'summary_large_image',
        title: `${name} (@${profile.username}) · Recommendly`,
        description: profile.bio ?? `Recommend something to ${name}. No account needed.`,
      },
    }
  } catch {
    return { title: 'Profile' }
  }
}

function SectionHead({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 mb-4">
      <h2 className="text-lg sm:text-xl font-black text-ink tracking-tight">{children}</h2>
      {hint && <span className="hidden sm:block text-xs font-semibold text-ink-3 flex-shrink-0">{hint}</span>}
    </div>
  )
}

export default async function PublicProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('public_profiles')
    .select('*')
    .eq('username', username)
    .single()

  if (!profile) notFound()

  const typedProfile = profile as Profile
  const displayName = typedProfile.display_name || typedProfile.username

  // Public lists (metadata only). Recommendations come from a column-limited
  // view that never exposes the owner's private user_note / recommender_note.
  // show_on_profile hides "unlisted" shelves; falls back to the legacy query
  // until migration 018 has run.
  let { data: rawLists } = await supabase
    .from('recommendation_lists')
    .select('id, title, category, token, description, recs_public, show_on_profile')
    .eq('user_id', typedProfile.id)
    .eq('is_public', true)
    .eq('show_on_profile', true)
    .order('created_at', { ascending: false })
  if (!rawLists) {
    const legacy = await supabase
      .from('recommendation_lists')
      .select('id, title, category, token, description, recs_public')
      .eq('user_id', typedProfile.id)
      .eq('is_public', true)
      .order('created_at', { ascending: false })
    rawLists = legacy.data as typeof rawLists
  }

  const listRows = rawLists ?? []
  const { data: recRows } = listRows.length
    ? await supabase.from('public_recommendations').select('*').in('list_id', listRows.map(l => l.id))
    : { data: [] }

  const recsByList = new Map<string, Recommendation[]>()
  for (const r of (recRows ?? []) as Recommendation[]) {
    const arr = recsByList.get(r.list_id) ?? []
    arr.push(r)
    recsByList.set(r.list_id, arr)
  }
  const typedLists = listRows.map(l => ({
    ...l,
    recommendations: recsByList.get(l.id) ?? [],
  })) as unknown as RecommendationList[]

  // Earned badges — public by design (RLS allows select for everyone)
  const { data: badgeRows } = await supabase
    .from('user_badges')
    .select('badge_id')
    .eq('user_id', typedProfile.id)
  const earnedSet = new Set((badgeRows ?? []).map(r => r.badge_id))
  const earnedBadges = BADGES.filter(b => earnedSet.has(b.id))

  const social = typedProfile.social_links
  // The marks are the brands; the tiles are ours. One neutral hover for all of
  // them, matching every other interactive surface in the app.
  const socialLinks = [
    { key: 'x',         icon: XIcon,         label: 'X',
      href: social?.twitter ? `https://x.com/${social.twitter.replace('@', '')}` : null },
    { key: 'instagram', icon: InstagramIcon, label: 'Instagram',
      href: social?.instagram ? `https://instagram.com/${social.instagram.replace('@', '')}` : null },
    { key: 'tiktok',    icon: TikTokIcon,    label: 'TikTok',
      href: social?.tiktok ? `https://tiktok.com/@${social.tiktok.replace('@', '')}` : null },
    { key: 'github',    icon: GitHubIcon,    label: 'GitHub',
      href: social?.github ? `https://github.com/${social.github}` : null },
    { key: 'website',   icon: Globe,         label: 'Website',
      href: safeHttpUrl(social?.website) },
  ].filter(s => s.href)

  // Taste — a light touch, not a wall of chips: max 2 genres per category
  const fav = typedProfile.favorites
  const tasteChips = fav ? ([
    ['movies', fav.movie_genres] as const,
    ['series', fav.series_genres] as const,
    ['music',  fav.music_genres] as const,
    ['books',  fav.book_genres] as const,
  ]).flatMap(([cat, genres]) =>
    (genres ?? []).slice(0, 2).map(g => ({ cat: cat as Category, label: g }))
  ) : []
  const tasteLines = fav ? [
    fav.favorite_movie && { cat: 'movies' as Category, text: fav.favorite_movie },
    fav.favorite_show && { cat: 'series' as Category, text: fav.favorite_show },
    fav.favorite_artists?.[0] && { cat: 'music' as Category, text: fav.favorite_artists[0] },
    fav.favorite_book && { cat: 'books' as Category, text: fav.favorite_book },
  ].filter(Boolean) as { cat: Category; text: string }[] : []

  // Public inbox showcase — only lists that opted in and actually have recs
  const showcaseLists = typedLists
    .map(list => ({ list, groups: groupRecs((list.recommendations ?? []).filter(r => r.status !== 'archived' || r.rating)) }))
    .filter(x => x.list.recs_public && x.groups.length > 0)
    .map(x => ({ ...x, groups: [...x.groups].sort((a, b) => (b.primary.rating ?? 0) - (a.primary.rating ?? 0)).slice(0, 12) }))

  const publicPicks = showcaseLists.reduce((n, x) => n + x.groups.length, 0)

  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.startsWith('https')
    ? process.env.NEXT_PUBLIC_APP_URL
    : 'https://rcmndly.com'
  const profileUrl = `${appUrl}/u/${typedProfile.username}`

  return (
    <div className="relative min-h-screen">
      {/* ProfilePage rather than plain Person: this page is *about* someone and
          its whole point is the "recommend to them" action, which is what the
          mainEntity + potentialAction pair expresses. */}
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        '@id': profileUrl,
        url: profileUrl,
        name: `${displayName} (@${typedProfile.username})`,
        dateCreated: typedProfile.created_at,
        inLanguage: 'en',
        primaryImageOfPage: `${profileUrl}/opengraph-image`,
        isPartOf: { '@type': 'WebSite', '@id': `${appUrl}/#website`, name: 'Recommendly' },
        mainEntity: {
          '@type': 'Person',
          name: displayName,
          alternateName: `@${typedProfile.username}`,
          identifier: typedProfile.username,
          url: profileUrl,
          ...(typedProfile.bio ? { description: typedProfile.bio } : {}),
          ...(typedProfile.avatar_url ? { image: typedProfile.avatar_url } : {}),
        },
        ...(typedLists.length > 0 ? {
          significantLink: typedLists.map(l => `${appUrl}/r/${l.token}`),
        } : {}),
      }} />

      {/* Background blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[15%] -left-[10%] w-[55%] h-[55%] rounded-full blur-[150px]"
          style={{ background: 'rgba(37,99,235,0.05)' }} />
        <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[140px]"
          style={{ background: 'rgba(124,58,237,0.05)' }} />
      </div>

      <SiteNav />

      <main className="relative z-10 max-w-4xl mx-auto px-4 py-8 sm:py-10">

        {/* ══ Profile hero — photo, name, bio, at-a-glance numbers ══ */}
        <section className="frost-strong rounded-3xl p-6 sm:p-8 mb-8 shadow-card ">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-7 text-center sm:text-left">
            <div className="relative flex-shrink-0">
              <div aria-hidden className="absolute -inset-3 rounded-full blur-2xl bg-brand opacity-30" />
              <div className="relative p-[3px] rounded-full bg-brand shadow-[0_10px_40px_rgba(59,130,246,0.4)]">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-paper">
                  <Avatar src={typedProfile.avatar_url} seed={typedProfile.username} size={112} />
                </div>
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="font-black tracking-tight text-ink leading-tight"
                style={{ fontSize: 'clamp(1.75rem, 5vw, 2.5rem)' }}>
                {displayName}
              </h1>
              <p className="text-ink-3 text-sm font-medium mt-0.5">@{typedProfile.username}</p>
              {typedProfile.bio && (
                <p className="text-ink-2 text-sm sm:text-[15px] mt-3 leading-relaxed">{typedProfile.bio}</p>
              )}

              {/* Numbers — makes the profile feel alive */}
              <div className="flex items-center justify-center sm:justify-start gap-5 mt-4">
                {[
                  { n: typedLists.length, label: typedLists.length === 1 ? 'list' : 'lists' },
                  ...(publicPicks > 0 ? [{ n: publicPicks, label: publicPicks === 1 ? 'pick' : 'picks' }] : []),
                  ...(earnedBadges.length > 0 ? [{ n: earnedBadges.length, label: 'badges' }] : []),
                ].map(s => (
                  <div key={s.label} className="text-center sm:text-left">
                    <p className="text-xl font-black text-ink leading-none">{s.n}</p>
                    <p className="text-[10px] uppercase tracking-widest font-bold text-ink-3 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>

              {socialLinks.length > 0 && (
                <div className="flex items-center justify-center sm:justify-start gap-2 mt-4">
                  {socialLinks.map(({ key, icon: Icon, href, label }) => (
                    <a key={key} href={href!} target="_blank" rel="noopener noreferrer"
                      title={label} aria-label={label}
                      className="w-10 h-10 rounded-xl bg-sunken border-2 border-line flex items-center justify-center text-ink-2 transition-all duration-200 hover:bg-sunken hover:border-line-firm hover:text-ink hover:-translate-y-0.5 hover:shadow-card hover:">
                      <Icon className="w-[18px] h-[18px]" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ══ The reason you're here — the big CTA ══ */}
        <section className="mb-10">
          <SectionHead hint={typedLists.length > 0 ? 'no account needed · 20 seconds' : undefined}>
            Recommend {displayName} something
          </SectionHead>
          {typedLists.length === 0 ? (
            <div className="frost rounded-2xl py-14 flex flex-col items-center gap-3">
              <Inbox className="w-8 h-8 text-ink-3" />
              <p className="text-ink-3 text-sm">No lists yet, check back soon</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {typedLists.map(list => {
                const m = CATEGORY_META[list.category]
                const count = (list.recommendations ?? []).length
                return (
                  <Link key={list.id} href={`/r/${list.token}`}
                    className="group relative frost-strong rounded-2xl p-4 sm:p-5 flex items-center gap-4 transition-all hover:-translate-y-1 border-2 overflow-hidden"
                    style={{ borderColor: `color-mix(in srgb, ${m.accent} 19%, transparent)` }}>
                    {/* accent wash that lights up on hover */}
                    <span aria-hidden className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ background: `linear-gradient(120deg, color-mix(in srgb, ${m.accent} 13%, transparent), transparent 70%)` }} />
                    <span className="relative w-14 h-14 rounded-2xl flex items-center justify-center border-2 flex-shrink-0 transition-transform group-hover:scale-110"
                      style={{ background: `color-mix(in srgb, ${m.accent} 9%, transparent)`, borderColor: `color-mix(in srgb, ${m.accent} 25%, transparent)` }}>
                      <m.Icon className="w-7 h-7" style={{ color: m.accent }} />
                    </span>
                    <div className="relative flex-1 min-w-0">
                      <p className="font-black text-ink text-[17px] leading-snug truncate">{list.title}</p>
                      <p className="text-[13px] text-ink-2 truncate mt-0.5">
                        {list.description || `Send ${displayName} a ${m.label.toLowerCase().replace(/s$/, '')} tip`}
                      </p>
                      <span className="inline-block text-[11px] font-black mt-1.5" style={{ color: m.accent }}>
                        {count > 0 ? `${count} rec${count !== 1 ? 's' : ''}` : 'Add yours'}
                      </span>
                    </div>
                    <ArrowRight className="relative w-5 h-5 flex-shrink-0 transition-all group-hover:translate-x-1" style={{ color: m.accent }} />
                  </Link>
                )
              })}
            </div>
          )}
        </section>

        {/* ══ Taste ══ */}
        {(tasteChips.length > 0 || tasteLines.length > 0) && (
          <section className="mb-10">
            <SectionHead>Taste</SectionHead>
            <div className="frost rounded-2xl p-5 flex flex-col gap-4">
              {tasteChips.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tasteChips.map((c, i) => {
                    const m = CATEGORY_META[c.cat]
                    return (
                      <span key={`${c.label}-${i}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold"
                        style={{ background: `color-mix(in srgb, ${m.accent} 7%, transparent)`, borderColor: `color-mix(in srgb, ${m.accent} 21%, transparent)`, color: m.accent }}>
                        <m.Icon className="w-3.5 h-3.5" />{c.label}
                      </span>
                    )
                  })}
                </div>
              )}
              {tasteLines.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm border-t border-line pt-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-ink-3">Loves</span>
                  {tasteLines.map((l, i) => {
                    const m = CATEGORY_META[l.cat]
                    return (
                      <span key={i} className="inline-flex items-center gap-1.5 text-ink font-medium">
                        <m.Icon className="w-3.5 h-3.5" style={{ color: m.accent }} />{l.text}
                      </span>
                    )
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ══ Public inbox — bigger posters, easier to scan ══ */}
        {showcaseLists.length > 0 && (
          <section className="mb-10">
            <SectionHead hint="what friends already sent">In {displayName}&rsquo;s inbox</SectionHead>
            <div className="flex flex-col gap-7">
              {showcaseLists.map(({ list, groups }) => {
                const m = CATEGORY_META[list.category]
                return (
                  <div key={list.id}>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: `color-mix(in srgb, ${m.accent} 9%, transparent)` }}>
                        <m.Icon className="w-3.5 h-3.5" style={{ color: m.accent }} />
                      </span>
                      <p className="text-sm font-bold text-ink">{list.title}</p>
                      <span className="text-xs text-ink-3">· {groups.length}</span>
                    </div>
                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
                      {groups.map(g => {
                        const meta = g.primary.item_metadata
                        const hasPoster = !!meta?.poster_url && list.category !== 'places'
                        return (
                          <div key={g.primary.id} className="w-[104px] flex-shrink-0 group/pick">
                            <div className="relative w-[104px] h-[150px] rounded-xl overflow-hidden border border-line bg-sunken transition-transform group-hover/pick:-translate-y-1">
                              {hasPoster ? (
                                <Image src={meta!.poster_url!} alt={g.primary.item_title} fill className="object-cover" sizes="104px" />
                              ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-2 text-center"
                                  style={{ background: `linear-gradient(160deg, color-mix(in srgb, ${m.accent} 16%, transparent), color-mix(in srgb, ${m.accent} 3%, transparent))` }}>
                                  <m.Icon className="w-5 h-5" style={{ color: m.accent }} />
                                  <p className="text-[10px] font-bold text-ink leading-tight line-clamp-3">{g.primary.item_title}</p>
                                </div>
                              )}
                              {g.all.length > 1 && (
                                <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-amber-500/95 text-[9px] font-black text-black">
                                  ×{g.all.length}
                                </span>
                              )}
                              {g.primary.rating ? (
                                <span className="absolute bottom-1.5 right-1.5 flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-sunken text-[10px] font-bold text-rose-700">
                                  <Heart className="w-2.5 h-2.5" style={{ fill: '#fb7185' }} />{g.primary.rating}
                                </span>
                              ) : null}
                            </div>
                            <p className="text-[11px] text-ink-2 leading-tight mt-1.5 line-clamp-2">{g.primary.item_title}</p>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* ══ Badges ══ */}
        {earnedBadges.length > 0 && (
          <section className="mb-10">
            <SectionHead hint={`${earnedBadges.length} earned`}>Badges</SectionHead>
            <ProfileBadges earnedIds={earnedBadges.map(b => b.id)} />
          </section>
        )}

        {/* ══ Upsell — an actual card, not grey fine print ══ */}
        <section className="rounded-2xl px-6 py-7 text-center border border-line"
          style={{ background: 'linear-gradient(120deg, rgba(37,99,235,0.05), rgba(124,58,237,0.05))' }}>
          <p className="text-lg font-black text-ink tracking-tight">Want your own inbox?</p>
          <p className="text-sm text-ink-2/90 mt-1.5 max-w-sm mx-auto leading-relaxed">
            Collect every tip your friends send you, behind one link that&rsquo;s yours.
          </p>
          <Link href="/auth/register"
            className="inline-flex items-center gap-2 mt-5 px-6 py-3 rounded-xl text-white text-sm font-bold bg-brand transition-all hover:-translate-y-0.5 shadow-[0_12px_32px_rgba(59,130,246,0.4)]">
            Get your link <ArrowRight className="w-4 h-4" />
          </Link>
          <p className="mt-4">
            <a href={`mailto:support@rcmndly.com?subject=${encodeURIComponent(`Report profile: @${typedProfile.username}`)}`}
              className="text-[11px] text-ink-3 hover:text-ink-2 transition-colors">
              Report this profile
            </a>
          </p>
        </section>
      </main>
      <MiniFooter />
    </div>
  )
}

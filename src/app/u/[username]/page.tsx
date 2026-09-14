import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import {
  Globe, ArrowRight, Inbox
} from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import XIcon from '@/components/ui/XIcon'
import { InstagramIcon, TikTokIcon, GitHubIcon } from '@/components/ui/BrandIcons'
import MiniFooter from '@/components/MiniFooter'
import { createClient } from '@/lib/supabase/server'
import type { RecommendationList, Recommendation, Profile, Category, ItemMetadata } from '@/types'

/** What public_library exposes. Deliberately not the whole LibraryItem: the
 *  owner's source_rec_id never leaves the dashboard. */
type PublicLibraryItem = {
  id: string
  category: Category
  item_title: string
  item_metadata: ItemMetadata | null
  rating: number | null
  created_at: string
}
import { CATEGORY_META, CATEGORY_DONE } from '@/lib/categories'
import { scoreColor, formatScore } from '@/lib/score'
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

  // The library, only if it has been switched on. Reads a column-limited view
  // that itself filters on the flag, so the check here is about not making a
  // pointless request, not about access. Degrades to empty if migration 027
  // has not run: library_public reads as undefined and the fetch is skipped.
  const { data: libraryRows } = typedProfile.library_public
    ? await supabase
        .from('public_library')
        .select('id, category, item_title, item_metadata, rating, created_at')
        .eq('user_id', typedProfile.id)
        .order('created_at', { ascending: false })
        .limit(60)
    : { data: [] }
  const publicLibrary = (libraryRows ?? []) as PublicLibraryItem[]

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
    <div className="min-h-screen">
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

      <SiteNav />

      {/* Narrower than the dashboard on purpose. The manual reads this as a
          link-in-bio page, judged in two seconds, and at 4xl the hero row left
          a third of the card empty. 3xl still holds the two columns of shelf
          cards the manual asks for. */}
      <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10">

        {/* ══ Profile hero — photo, name, bio, at-a-glance numbers ══
             The photo sits beside the name rather than above it. Centred, it
             left a column of empty card either side of itself on a phone and
             pushed everything below the fold; alongside the name it uses that
             width and the whole header is shorter. Bio and numbers run the
             full width underneath, where they have room to breathe. ══ */}
        <section className="frost-strong rounded-card p-5 sm:p-7 mb-8">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border border-line flex-shrink-0">
              <Avatar src={typedProfile.avatar_url} seed={typedProfile.username} size={96} />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-ink leading-tight truncate">
                {displayName}
              </h1>
              <p className="text-ink-3 text-sm font-medium mt-0.5 truncate">@{typedProfile.username}</p>
              {socialLinks.length > 0 && (
                <div className="flex items-center gap-1.5 mt-2.5">
                  {socialLinks.map(({ key, icon: Icon, href, label }) => (
                    <a key={key} href={href!} target="_blank" rel="noopener noreferrer"
                      title={label} aria-label={label}
                      className="w-8 h-8 rounded-ui bg-surface border border-line-firm flex items-center justify-center text-ink-2 transition-all hover:bg-sunken hover:text-ink hover:-translate-y-0.5">
                      <Icon className="w-4 h-4" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          {typedProfile.bio && (
            <p className="text-ink-2 text-sm sm:text-[15px] mt-4 leading-relaxed text-pretty">{typedProfile.bio}</p>
          )}

          {/* Numbers — full width, so four of them still fit a 375px phone
              without wrapping into the bio. */}
          <div className="flex items-center gap-x-6 gap-y-3 flex-wrap mt-4 pt-4 border-t border-line">
            {[
              { n: typedLists.length, label: typedLists.length === 1 ? 'list' : 'lists' },
              ...(publicPicks > 0 ? [{ n: publicPicks, label: publicPicks === 1 ? 'pick' : 'picks' }] : []),
              ...(publicLibrary.length > 0 ? [{ n: publicLibrary.length, label: 'finished' }] : []),
              ...(earnedBadges.length > 0 ? [{ n: earnedBadges.length, label: 'badges' }] : []),
            ].map(s => (
              <div key={s.label}>
                <p className="text-xl font-black text-ink leading-none">{s.n}</p>
                <p className="text-[10px] uppercase tracking-widest font-bold text-ink-3 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ══ The reason you're here — the big CTA ══ */}
        <section className="mb-10">
          <SectionHead hint={typedLists.length > 0 ? 'no account needed · 20 seconds' : undefined}>
            Recommend {displayName} something
          </SectionHead>
          {typedLists.length === 0 ? (
            <div className="frost rounded-card py-14 flex flex-col items-center gap-3">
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
                    className="group bg-surface rounded-ui p-4 flex items-center gap-3.5 border transition-transform hover:-translate-y-0.5"
                    style={{ borderColor: `color-mix(in srgb, ${m.accent} 20%, transparent)` }}>
                    <span className="w-11 h-11 rounded-ui flex items-center justify-center border flex-shrink-0"
                      style={{
                        background: `color-mix(in srgb, ${m.accent} 12%, transparent)`,
                        borderColor: `color-mix(in srgb, ${m.accent} 32%, transparent)`,
                      }}>
                      <m.Icon className="w-5 h-5" style={{ color: m.accent }} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-black text-ink text-[15px] leading-snug truncate">{list.title}</p>
                      <p className="text-[13px] text-ink-2 truncate mt-0.5">
                        {list.description || `Send ${displayName} a ${m.one} tip`}
                      </p>
                      <span className="inline-block text-[11px] font-black mt-1" style={{ color: m.accent }}>
                        {count > 0 ? `${count} rec${count !== 1 ? 's' : ''}` : 'Add yours'}
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 flex-shrink-0 transition-transform group-hover:translate-x-0.5" style={{ color: m.accent }} />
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
            <div className="frost rounded-card p-5 flex flex-col gap-4">
              {tasteChips.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tasteChips.map((c, i) => {
                    const m = CATEGORY_META[c.cat]
                    return (
                      <span key={`${c.label}-${i}`}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-ui border text-[13px] font-bold"
                        style={{ background: `color-mix(in srgb, ${m.accent} 12%, transparent)`, borderColor: `color-mix(in srgb, ${m.accent} 32%, transparent)`, color: m.accent }}>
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

        {/* ══ Public inbox — bigger posters, easier to scan ══
             No scores here on purpose. These are things other people sent, and
             a public number attached to someone's gift reads as a verdict on
             them. The score stays in the owner's own dashboard. ══ */}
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
                                <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[9px] font-black text-white"
                                  style={{ background: 'var(--brand)' }}>
                                  ×{g.all.length}
                                </span>
                              )}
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

        {/* ══ Library — what they actually finished ══
             Scores stay here, unlike in the inbox above. A number on a shelf of
             things someone watched is their own verdict on the thing; a number
             on a gift is a verdict on the friend who sent it. ══ */}
        {publicLibrary.length > 0 && (
          <section className="mb-10">
            <SectionHead hint={`${publicLibrary.length} finished`}>
              {displayName}&rsquo;s library
            </SectionHead>
            <div className="frost rounded-card overflow-hidden">
              {publicLibrary.map((item, i) => {
                const m = CATEGORY_META[item.category]
                const meta = item.item_metadata
                const sub = [meta?.year, meta?.author || meta?.artist].filter(Boolean).join(' · ')
                return (
                  <div key={item.id}
                    className={`flex items-center gap-3 px-4 py-3 ${i ? 'border-t border-line' : ''}`}>
                    <span className="w-8 h-8 rounded-ui flex items-center justify-center flex-shrink-0"
                      style={{ background: `color-mix(in srgb, ${m.accent} 12%, transparent)` }}>
                      <m.Icon className="w-4 h-4" style={{ color: m.accent }} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-ink truncate">{item.item_title}</span>
                      <span className="block text-xs text-ink-3 truncate">
                        <span style={{ color: m.accent }} className="font-bold">{CATEGORY_DONE[item.category].done}</span>
                        {sub ? ` · ${sub}` : ''}
                      </span>
                    </span>
                    {item.rating !== null && item.rating !== undefined && (
                      <span className="flex-shrink-0 px-1.5 py-0.5 rounded-md border text-[11px] font-black tabular-nums"
                        style={{
                          background: `color-mix(in srgb, ${scoreColor(item.rating)} 14%, transparent)`,
                          borderColor: `color-mix(in srgb, ${scoreColor(item.rating)} 40%, transparent)`,
                          color: scoreColor(item.rating),
                        }}>
                        {formatScore(item.rating)}
                      </span>
                    )}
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
        <section className="rounded-card px-6 py-7 text-center border border-line"
          style={{ background: 'var(--brand-wash)' }}>
          <p className="text-lg font-black text-ink tracking-tight">Want your own inbox?</p>
          <p className="text-sm text-ink-2 mt-1.5 max-w-sm mx-auto leading-relaxed">
            Collect every tip your friends send you, behind one link that&rsquo;s yours.
          </p>
          <Link href="/auth/register"
            className="inline-flex items-center gap-2 mt-5 h-11 px-5 rounded-ui text-white text-sm font-bold bg-brand shadow-lift transition-transform hover:-translate-y-0.5">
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

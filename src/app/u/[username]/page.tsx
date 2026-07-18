import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { AtSign, GitFork, Globe, ArrowRight, Inbox, Heart } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import XIcon from '@/components/ui/XIcon'
import BetaBadge from '@/components/ui/BetaBadge'
import MiniFooter from '@/components/MiniFooter'
import { createClient } from '@/lib/supabase/server'
import type { RecommendationList, Recommendation, Profile, Category } from '@/types'
import { CATEGORY_META } from '@/lib/categories'
import { safeHttpUrl } from '@/lib/utils'
import { BADGES } from '@/lib/badges'
import { groupRecs } from '@/lib/recommendations'
import ProfileBadges from './ProfileBadges'

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params
  try {
    const supabase = await createClient()
    const { data: profile } = await supabase
      .from('public_profiles')
      .select('username, display_name, bio')
      .eq('username', username)
      .single()
    if (!profile) return { title: 'Profile not found', robots: { index: false } }

    const name = profile.display_name || profile.username
    return {
      title: `${name} (@${profile.username})`,
      description: profile.bio
        ?? `Recommend movies, series, books and music to ${name} — no account needed. Takes 20 seconds.`,
      openGraph: {
        title: `${name} (@${profile.username}) · Recommendly`,
        description: profile.bio ?? `Recommend something to ${name} — no account needed.`,
        url: `/u/${profile.username}`,
      },
    }
  } catch {
    return { title: 'Profile' }
  }
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-3">{children}</p>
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
  const socialLinks = [
    { key: 'x',         icon: XIcon,   href: social?.twitter ? `https://x.com/${social.twitter.replace('@', '')}` : null, label: 'X' },
    { key: 'instagram', icon: AtSign,  href: social?.instagram ? `https://instagram.com/${social.instagram.replace('@', '')}` : null, label: 'Instagram' },
    { key: 'github',    icon: GitFork, href: social?.github ? `https://github.com/${social.github}` : null, label: 'GitHub' },
    { key: 'website',   icon: Globe,   href: safeHttpUrl(social?.website), label: 'Website' },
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

  return (
    <div className="relative min-h-screen">
      {/* Background blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[15%] -left-[10%] w-[55%] h-[55%] rounded-full blur-[150px]"
          style={{ background: 'rgba(37,99,235,0.20)' }} />
        <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[140px]"
          style={{ background: 'rgba(124,58,237,0.13)' }} />
      </div>

      <header className="sticky top-0 z-20 flex justify-center pt-4 px-4">
        <nav className="frost flex items-center gap-2 px-4 py-2 rounded-full shadow-xl shadow-black/30">
          <Link href="/" className="flex items-center gap-2 group">
            <span className="w-5 h-5 rounded-md flex items-center justify-center text-white text-[10px] font-black transition-transform group-hover:scale-110 group-hover:-rotate-6 bg-brand">R</span>
            <span className="text-xs font-bold tracking-tight text-white">Recommendly</span>
            <BetaBadge />
          </Link>
        </nav>
      </header>

      <main className="relative z-10 max-w-xl mx-auto px-4 py-10">

        {/* ══ Profile — centered, calm ══ */}
        <section className="flex flex-col items-center text-center mb-12">
          <div className="p-[3px] rounded-full bg-brand shadow-[0_10px_40px_rgba(59,130,246,0.35)] mb-4">
            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#04071a]">
              <Avatar src={typedProfile.avatar_url} seed={typedProfile.username} size={96} />
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">{displayName}</h1>
          <p className="text-slate-500 text-sm mt-0.5">@{typedProfile.username}</p>
          {typedProfile.bio && (
            <p className="text-slate-300 text-sm mt-3 leading-relaxed max-w-sm">{typedProfile.bio}</p>
          )}
          {socialLinks.length > 0 && (
            <div className="flex items-center gap-2 mt-4">
              {socialLinks.map(({ key, icon: Icon, href, label }) => (
                <a key={key} href={href!} target="_blank" rel="noopener noreferrer" title={label}
                  className="w-8 h-8 rounded-full bg-white/6 hover:bg-white/12 flex items-center justify-center text-slate-400 hover:text-white transition-all border border-white/10 hover:-translate-y-0.5">
                  <Icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          )}
        </section>

        {/* ══ The reason you're here — recommend something ══ */}
        <section className="mb-12">
          <Eyebrow>Recommend {displayName} something</Eyebrow>
          {typedLists.length === 0 ? (
            <div className="frost rounded-2xl py-12 flex flex-col items-center gap-3">
              <Inbox className="w-7 h-7 text-slate-600" />
              <p className="text-slate-500 text-sm">No lists yet — check back soon</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {typedLists.map(list => {
                const m = CATEGORY_META[list.category]
                const count = (list.recommendations ?? []).length
                return (
                  <Link key={list.id} href={`/r/${list.token}`}
                    className="group frost-strong rounded-2xl p-4 flex flex-col gap-2.5 transition-all hover:-translate-y-1 hover:bg-white/8 border border-white/10">
                    <span className="w-10 h-10 rounded-xl flex items-center justify-center border transition-transform group-hover:scale-110"
                      style={{ background: `${m.accent}14`, borderColor: `${m.accent}35` }}>
                      <m.Icon className="w-5 h-5" style={{ color: m.accent }} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-white text-sm leading-snug line-clamp-1">{list.title}</p>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {list.description || `${m.label} · 20 seconds`}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-auto pt-1">
                      <span className="text-[10px] font-bold text-slate-500">
                        {count > 0 ? `${count} rec${count !== 1 ? 's' : ''}` : 'be first'}
                      </span>
                      <ArrowRight className="w-4 h-4 transition-all group-hover:translate-x-1" style={{ color: m.accent }} />
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </section>

        {/* ══ Taste — one light card ══ */}
        {(tasteChips.length > 0 || tasteLines.length > 0) && (
          <section className="mb-12">
            <Eyebrow>Taste</Eyebrow>
            <div className="frost rounded-2xl p-4 flex flex-col gap-3">
              {tasteChips.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {tasteChips.map((c, i) => {
                    const m = CATEGORY_META[c.cat]
                    return (
                      <span key={`${c.label}-${i}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold"
                        style={{ background: `${m.accent}0d`, borderColor: `${m.accent}30`, color: m.accent }}>
                        <m.Icon className="w-3 h-3" />{c.label}
                      </span>
                    )
                  })}
                </div>
              )}
              {tasteLines.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                  <span className="font-semibold">Loves:</span>
                  {tasteLines.map((l, i) => {
                    const m = CATEGORY_META[l.cat]
                    return (
                      <span key={i} className="inline-flex items-center gap-1.5 text-slate-300">
                        <m.Icon className="w-3 h-3" style={{ color: m.accent }} />{l.text}
                      </span>
                    )
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ══ Public inbox — what people already recommended ══ */}
        {showcaseLists.length > 0 && (
          <section className="mb-12">
            <Eyebrow>In {displayName}&rsquo;s inbox</Eyebrow>
            <div className="flex flex-col gap-6">
              {showcaseLists.map(({ list, groups }) => {
                const m = CATEGORY_META[list.category]
                return (
                  <div key={list.id}>
                    <div className="flex items-center gap-2 mb-2.5">
                      <m.Icon className="w-3.5 h-3.5" style={{ color: m.accent }} />
                      <p className="text-xs font-bold text-slate-400">{list.title}</p>
                      <span className="text-[10px] text-slate-600">· {groups.length}</span>
                    </div>
                    <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-none">
                      {groups.map(g => {
                        const meta = g.primary.item_metadata
                        const hasPoster = !!meta?.poster_url && list.category !== 'places'
                        return (
                          <div key={g.primary.id} className="w-[76px] flex-shrink-0">
                            <div className="relative w-[76px] h-[110px] rounded-lg overflow-hidden border border-white/10 bg-black/40">
                              {hasPoster ? (
                                <Image src={meta!.poster_url!} alt={g.primary.item_title} fill className="object-cover" sizes="76px" />
                              ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 p-1.5 text-center"
                                  style={{ background: `linear-gradient(160deg, ${m.accent}22, ${m.accent}05)` }}>
                                  <m.Icon className="w-4 h-4" style={{ color: m.accent }} />
                                  <p className="text-[8px] font-bold text-slate-300 leading-tight line-clamp-3">{g.primary.item_title}</p>
                                </div>
                              )}
                              {g.all.length > 1 && (
                                <span className="absolute top-1 left-1 px-1 py-px rounded bg-amber-500/90 text-[8px] font-bold text-black">×{g.all.length}</span>
                              )}
                              {g.primary.rating ? (
                                <span className="absolute bottom-1 right-1 flex items-center gap-0.5 px-1 py-px rounded bg-black/70 text-[9px] font-bold text-rose-400">
                                  <Heart className="w-2 h-2" style={{ fill: '#fb7185' }} />{g.primary.rating}
                                </span>
                              ) : null}
                            </div>
                            <p className="text-[10px] text-slate-500 leading-tight mt-1 line-clamp-2">{g.primary.item_title}</p>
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

        {/* ══ Badges — quiet icon row ══ */}
        {earnedBadges.length > 0 && (
          <section className="mb-12">
            <Eyebrow>Badges · {earnedBadges.length}</Eyebrow>
            <ProfileBadges earnedIds={earnedBadges.map(b => b.id)} />
          </section>
        )}

        {/* ══ Soft upsell + report ══ */}
        <section className="text-center flex flex-col items-center gap-2.5">
          <Link href="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-300 transition-colors">
            Want your own recommendation inbox?
            <ArrowRight className="w-3 h-3" />
          </Link>
          <a href={`mailto:support@rcmndly.com?subject=${encodeURIComponent(`Report profile: @${typedProfile.username}`)}`}
            className="text-[11px] text-slate-700 hover:text-slate-400 transition-colors">
            Report this profile
          </a>
        </section>
      </main>
      <MiniFooter />
    </div>
  )
}

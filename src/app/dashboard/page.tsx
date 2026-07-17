import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import type { RecommendationList, Profile, LibraryItem } from '@/types'
import { computeBadgeStats, earnedIds } from '@/lib/badges'
import DashboardView from '@/components/dashboard/DashboardView'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/auth/login')

  // show_on_profile needs migration 018 — fall back to the legacy column set until it runs
  let { data: lists } = await supabase
    .from('recommendation_lists')
    .select('id, user_id, category, title, description, token, is_public, recs_public, show_on_profile, created_at, recommendations(id, list_id, recommender_name, recommender_note, item_title, item_metadata, status, rating, user_note, created_at)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .order('created_at', { referencedTable: 'recommendations', ascending: false })
    .limit(300, { referencedTable: 'recommendations' })
  if (!lists) {
    const legacy = await supabase
      .from('recommendation_lists')
      .select('id, user_id, category, title, description, token, is_public, recs_public, created_at, recommendations(id, list_id, recommender_name, recommender_note, item_title, item_metadata, status, rating, user_note, created_at)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .order('created_at', { referencedTable: 'recommendations', ascending: false })
      .limit(300, { referencedTable: 'recommendations' })
    lists = legacy.data as typeof lists
  }

  const typedProfile = profile as Profile
  const typedLists = (lists ?? []) as RecommendationList[]

  // Shelf allowance (base 2 + referrals). Degrades to base 2 if migration 017
  // hasn't run yet.
  let shelfLimit = 2
  let referralCount = 0
  const { data: shelfData } = await supabase.rpc('my_shelf_limit')
  if (Array.isArray(shelfData) && shelfData[0]) {
    shelfLimit = shelfData[0].allowed ?? 2
    referralCount = shelfData[0].referrals ?? 0
  }

  // Personal library — degrades to empty if the table doesn't exist yet
  const { data: libraryRows } = await supabase
    .from('library_items')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  // ── Badges: persist newly earned ones so earned_at survives ──
  // Degrades gracefully if the user_badges table doesn't exist yet.
  let earnedDates: Record<string, string> = {}
  let newBadges: string[] = []
  const earned = earnedIds(computeBadgeStats(typedProfile, typedLists))
  const { data: existing } = await supabase
    .from('user_badges')
    .select('badge_id, earned_at')
    .eq('user_id', user.id)
  if (existing) {
    const have = new Set(existing.map(r => r.badge_id))
    const missing = earned.filter(id => !have.has(id))
    let rows = existing
    if (missing.length > 0) {
      const { data: inserted } = await supabase
        .from('user_badges')
        .insert(missing.map(badge_id => ({ user_id: user.id, badge_id })))
        .select('badge_id, earned_at')
      if (inserted) {
        newBadges = inserted.map(r => r.badge_id)
        rows = [...existing, ...inserted]
      }
    }
    earnedDates = Object.fromEntries(rows.map(r => [r.badge_id, r.earned_at]))
  }

  return (
    <DashboardView
      profile={typedProfile}
      lists={typedLists}
      library={(libraryRows ?? []) as LibraryItem[]}
      earnedDates={earnedDates}
      newBadges={newBadges}
      shelfLimit={shelfLimit}
      referralCount={referralCount}
    />
  )
}

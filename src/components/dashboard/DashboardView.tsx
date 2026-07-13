'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Copy, Check, Plus, Settings, LogOut, ExternalLink,
  LayoutDashboard, Inbox, Trash2, ArchiveRestore, ChevronDown,
  Search, SlidersHorizontal, X, Heart, CheckSquare, Trophy,
  Users, Eye, User, LayoutGrid, List as ListIcon, Grid3X3, Share2, Pencil, BookMarked,
  BarChart3, Lock,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Profile, RecommendationList, Recommendation, Category, LibraryItem } from '@/types'
import { CATEGORY_CONFIG } from '@/types'
import CreateListModal from './CreateListModal'
import ShareStoryModal from './ShareStoryModal'
import EditListModal from './EditListModal'
import BadgesModal from './BadgesModal'
import LibraryView from './library/LibraryView'
import OnboardingTour, { type TourStep } from './OnboardingTour'
import InviteModal from './InviteModal'
import AddLibraryModal from './library/AddLibraryModal'
import Avatar from '@/components/ui/Avatar'
import BetaBadge from '@/components/ui/BetaBadge'
import { cn } from '@/lib/utils'
import { toast } from '@/components/ui/Toaster'
import { CATEGORY_ICON, CATEGORY_BLOBS, CATEGORY_DONE } from '@/lib/categories'
import { BADGES, computeBadgeStats, isEarned } from '@/lib/badges'
import { groupRecs, joinNames, recGroupKey } from '@/lib/recommendations'
import RecCard from './recs/RecCard'
import RecRow from './recs/RecRow'
import PosterTile from './recs/PosterTile'

// ── Copy button ──────────────────────────────────────────────────
function CopyBtn({ url, size = 'md' }: { url: string; size?: 'sm' | 'md' }) {
  const [copied, setCopied] = useState(false)
  function copy(e: React.MouseEvent) {
    e.stopPropagation()
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button onClick={copy} className={cn(
      'flex items-center gap-1.5 rounded-full border transition-all font-semibold hover:-translate-y-0.5',
      copied
        ? 'bg-green-500/10 border-green-500/30 text-green-400'
        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10',
      size === 'sm' ? 'h-7 px-2.5 text-[11px]' : 'h-8 px-3 text-xs'
    )}>
      {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
      <span className="hidden sm:inline">{copied ? 'Copied!' : 'Copy link'}</span>
    </button>
  )
}

// ── Main DashboardView ───────────────────────────────────────────
export default function DashboardView({ profile, lists, library = [], earnedDates = {}, newBadges = [], shelfLimit = 2, referralCount = 0 }: {
  profile: Profile
  lists: RecommendationList[]
  library?: LibraryItem[]
  earnedDates?: Record<string, string>
  newBadges?: string[]
  shelfLimit?: number
  referralCount?: number
}) {
  const router = useRouter()
  const [selectedId, setSelectedId] = useState<string | null>(lists[0]?.id ?? null)
  const [localLists, setLocalLists] = useState(lists)
  const [localLibrary, setLocalLibrary] = useState(library)
  const [showAddLibrary, setShowAddLibrary] = useState(false)
  const [showCreate, setShowCreate] = useState(false)
  const [showInvite, setShowInvite] = useState(false)
  // Auto-open the badge grid once when something new was just unlocked
  const [showBadges, setShowBadges] = useState(false)
  // Unseen-badge counter for the button bubble — cleared when the grid is opened.
  // (We no longer auto-open the modal; it used to cover the onboarding tour.)
  const [unseenBadges, setUnseenBadges] = useState(newBadges.length)
  const [showShare, setShowShare] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [origin, setOrigin] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => { setOrigin(window.location.origin) }, [])

  // Close avatar dropdown on outside click
  useEffect(() => {
    if (!menuOpen) return
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [menuOpen])

  // Sync when server refreshes (e.g. after creating a new list)
  useEffect(() => {
    setLocalLists(lists)
    // Auto-select newly added list (last in array if it's new)
    if (lists.length > localLists.length) {
      setSelectedId(lists[lists.length - 1].id)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lists])

  const [archiveOpen, setArchiveOpen] = useState(false)
  // View mode (cards / list / posters), persisted
  const [viewMode, setViewMode] = useState<'cards' | 'list' | 'posters'>('cards')
  useEffect(() => {
    const saved = localStorage.getItem('rcmndly-view')
    if (saved === 'cards' || saved === 'list' || saved === 'posters') setViewMode(saved)
  }, [])
  function changeView(v: 'cards' | 'list' | 'posters') {
    setViewMode(v)
    localStorage.setItem('rcmndly-view', v)
  }
  // First-run guided tour — shown once, then remembered
  const [showTour, setShowTour] = useState(false)
  useEffect(() => {
    if (localStorage.getItem('rcmndly-tour')) return
    const t = setTimeout(() => setShowTour(true), 600) // let the layout settle first
    return () => clearTimeout(t)
  }, [])
  function endTour(openCreate: boolean) {
    localStorage.setItem('rcmndly-tour', 'done')
    setShowTour(false)
    if (openCreate && localLists.length === 0) setShowCreate(true)
  }

  // Stats panel visibility, persisted
  const [showStats, setShowStats] = useState(true)
  useEffect(() => {
    if (localStorage.getItem('rcmndly-stats') === 'off') setShowStats(false)
  }, [])
  function toggleStats() {
    setShowStats(s => {
      localStorage.setItem('rcmndly-stats', s ? 'off' : 'on')
      return !s
    })
  }
  // Filter & search
  const [searchQ, setSearchQ] = useState('')
  const [filterRating, setFilterRating] = useState(0)
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'rating' | 'alpha'>('newest')
  const [showFilters, setShowFilters] = useState(false)
  // Bulk select
  const [selectMode, setSelectMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const selectedList = localLists.find(l => l.id === selectedId) ?? null
  const allRecs = selectedList?.recommendations ?? []

  // Apply search + filter + sort
  function applyFilters(recs: Recommendation[]) {
    let r = [...recs]
    if (searchQ.trim()) {
      const q = searchQ.toLowerCase()
      r = r.filter(x =>
        x.item_title.toLowerCase().includes(q) ||
        x.recommender_name?.toLowerCase().includes(q) ||
        (x.item_metadata?.author ?? '').toLowerCase().includes(q) ||
        (x.item_metadata?.artist ?? '').toLowerCase().includes(q)
      )
    }
    if (filterRating > 0) r = r.filter(x => (x.rating ?? 0) >= filterRating)
    r.sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      if (sortBy === 'oldest') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      if (sortBy === 'rating') return (b.rating ?? 0) - (a.rating ?? 0)
      if (sortBy === 'alpha') return a.item_title.localeCompare(b.item_title)
      return 0
    })
    return r
  }

  const newRecs = applyFilters(allRecs.filter(r => r.status === 'new'))
  const doneRecs = applyFilters(allRecs.filter(r => r.status === 'completed'))
  const archivedRecs = applyFilters(allRecs.filter(r => r.status === 'archived'))
  const shareUrl = selectedList && origin ? `${origin}/r/${selectedList.token}` : ''

  const totalNew = localLists.reduce((s, l) => s + (l.recommendations?.filter(r => r.status === 'new').length ?? 0), 0)
  const totalAll = localLists.reduce((s, l) => s + (l.recommendations?.length ?? 0), 0)

  const badgeStats = computeBadgeStats(profile, localLists)
  const badgeEarnedCount = BADGES.filter(b => isEarned(b, badgeStats)).length

  // Stats for selected list
  const statsTotal = allRecs.length
  const statsSeen = allRecs.filter(r => r.status !== 'new').length
  const statsNew = allRecs.filter(r => r.status === 'new').length
  const statsRated = allRecs.filter(r => r.rating)
  const statsAvgRating = statsRated.length
    ? (statsRated.reduce((s, r) => s + (r.rating ?? 0), 0) / statsRated.length).toFixed(1)
    : null
  const statsWeek = allRecs.filter(r => Date.now() - new Date(r.created_at).getTime() < 7 * 86_400_000).length
  const activityDays = (() => {
    const days = Array(14).fill(0) as number[]
    const today = new Date(); today.setHours(0, 0, 0, 0)
    for (const r of allRecs) {
      const d = new Date(r.created_at); d.setHours(0, 0, 0, 0)
      const diff = Math.round((today.getTime() - d.getTime()) / 86_400_000)
      if (diff >= 0 && diff < 14) days[13 - diff]++
    }
    return days
  })()
  const topRecommender = (() => {
    const counts: Record<string, number> = {}
    allRecs.forEach(r => { if (r.recommender_name) counts[r.recommender_name] = (counts[r.recommender_name] ?? 0) + 1 })
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
    return top ? { name: top[0], count: top[1] } : null
  })()

  async function handleLogout() {
    const supabase = createClient()
    try { await supabase.auth.signOut() } catch { /* offline */ }
    router.push('/auth/login')
    router.refresh()
  }

  async function handleToggleRecsPublic(listId: string, next: boolean) {
    const supabase = createClient()
    try {
      const { error } = await supabase.from('recommendation_lists').update({ recs_public: next }).eq('id', listId)
      if (error) throw error
      setLocalLists(prev => prev.map(l => l.id === listId ? { ...l, recs_public: next } : l))
    } catch {
      toast("Couldn't update the list. Check your connection and try again.", 'error')
    }
  }

  // Mutations act on the whole duplicate-group so merged cards stay in sync.
  // All of them are optimistic: the UI updates instantly and only rolls back
  // if the write fails — hearts/archive must never wait for the network.
  async function updateGroup(ids: string[], patch: Partial<Recommendation>) {
    // Snapshot just the fields we're changing, per rec, for a surgical rollback
    const undo = new Map<string, Partial<Recommendation>>()
    for (const list of localLists) {
      for (const r of list.recommendations ?? []) {
        if (!ids.includes(r.id)) continue
        const old: Record<string, unknown> = {}
        for (const k of Object.keys(patch)) old[k] = r[k as keyof Recommendation]
        undo.set(r.id, old as Partial<Recommendation>)
      }
    }
    setLocalLists(prev => prev.map(list => ({
      ...list,
      recommendations: list.recommendations?.map(r => ids.includes(r.id) ? { ...r, ...patch } : r),
    })))
    const supabase = createClient()
    try {
      const { error } = await supabase.from('recommendations').update(patch).in('id', ids)
      if (error) throw error
    } catch {
      setLocalLists(prev => prev.map(list => ({
        ...list,
        recommendations: list.recommendations?.map(r => undo.has(r.id) ? { ...r, ...undo.get(r.id)! } : r),
      })))
      toast("Couldn't save the change. Check your connection and try again.", 'error')
    }
  }

  async function deleteGroup(ids: string[]) {
    const before = localLists
    setLocalLists(prev => prev.map(list => ({
      ...list,
      recommendations: list.recommendations?.filter(r => !ids.includes(r.id)),
    })))
    const supabase = createClient()
    try {
      const { error } = await supabase.from('recommendations').delete().in('id', ids)
      if (error) throw error
    } catch {
      setLocalLists(before)
      toast("Couldn't delete. Check your connection and try again.", 'error')
    }
  }

  // ── Personal library ─────────────────────────────────────────
  async function addLibraryItem(item: { category: Category; item_title: string; item_metadata: Recommendation['item_metadata']; rating: number | null }, sourceRecId?: string): Promise<boolean> {
    // Skip duplicates (same normalized title within the category)
    const key = recGroupKey({ item_title: item.item_title, item_metadata: item.item_metadata } as Recommendation)
    if (localLibrary.some(l => l.category === item.category && recGroupKey({ item_title: l.item_title, item_metadata: l.item_metadata } as Recommendation) === key)) {
      toast('Already in your library.', 'info')
      return true
    }
    const optimistic: LibraryItem = {
      id: `tmp-${Date.now()}`,
      user_id: profile.id,
      category: item.category,
      item_title: item.item_title,
      item_metadata: item.item_metadata,
      rating: item.rating,
      source_rec_id: sourceRecId ?? null,
      created_at: new Date().toISOString(),
    }
    setLocalLibrary(prev => [optimistic, ...prev])
    const supabase = createClient()
    try {
      const { data, error } = await supabase.from('library_items').insert({
        user_id: profile.id,
        category: item.category,
        item_title: item.item_title,
        item_metadata: item.item_metadata,
        rating: item.rating,
        source_rec_id: sourceRecId ?? null,
      }).select('*').single()
      if (error) throw error
      setLocalLibrary(prev => prev.map(l => l.id === optimistic.id ? (data as LibraryItem) : l))
      return true
    } catch {
      setLocalLibrary(prev => prev.filter(l => l.id !== optimistic.id))
      toast("Couldn't save to your library. Check your connection and try again.", 'error')
      return false
    }
  }

  async function updateLibraryItem(id: string, patch: Partial<LibraryItem>) {
    const before = localLibrary
    setLocalLibrary(prev => prev.map(l => l.id === id ? { ...l, ...patch } : l))
    const supabase = createClient()
    try {
      const { error } = await supabase.from('library_items').update(patch).eq('id', id)
      if (error) throw error
    } catch {
      setLocalLibrary(before)
      toast("Couldn't save the change. Check your connection and try again.", 'error')
    }
  }

  async function deleteLibraryItem(id: string) {
    const before = localLibrary
    setLocalLibrary(prev => prev.filter(l => l.id !== id))
    const supabase = createClient()
    try {
      const { error } = await supabase.from('library_items').delete().eq('id', id)
      if (error) throw error
    } catch {
      setLocalLibrary(before)
      toast("Couldn't delete. Check your connection and try again.", 'error')
    }
  }

  // "Watched it" — mark the whole duplicate-group done and shelve it in the library.
  // Clicking again undoes it: back to inbox, out of the library.
  async function markDoneGroup(ids: string[], rec: Recommendation, category: Category) {
    const isUndo = rec.status === 'completed'
    if (isUndo) {
      updateGroup(ids, { status: 'new' })
      const linked = localLibrary.filter(l => l.source_rec_id && ids.includes(l.source_rec_id))
      if (linked.length > 0) {
        setLocalLibrary(prev => prev.filter(l => !linked.some(x => x.id === l.id)))
        const supabase = createClient()
        supabase.from('library_items').delete().in('id', linked.map(l => l.id)).then(() => {})
      }
      return
    }
    updateGroup(ids, { status: 'completed' })
    await addLibraryItem({
      category,
      item_title: rec.item_title,
      item_metadata: rec.item_metadata,
      rating: rec.rating,
    }, rec.id)
    toast(`${CATEGORY_DONE[category].done} — saved to your library.`, 'success')
  }

  function toggleSelectMany(ids: string[]) {
    setSelectedIds(prev => {
      const next = new Set(prev)
      const allIn = ids.every(id => next.has(id))
      ids.forEach(id => allIn ? next.delete(id) : next.add(id))
      return next
    })
  }

  function selectAll() {
    const visible = [...newRecs, ...doneRecs, ...archivedRecs].map(r => r.id)
    setSelectedIds(new Set(visible))
  }

  function clearSelect() {
    setSelectedIds(new Set())
    setSelectMode(false)
  }

  async function bulkSetStatus(status: 'archived' | 'new', failMsg: string) {
    const ids = [...selectedIds]
    const before = localLists
    setLocalLists(prev => prev.map(list => ({
      ...list,
      recommendations: list.recommendations?.map(r => ids.includes(r.id) ? { ...r, status } : r),
    })))
    clearSelect()
    const supabase = createClient()
    try {
      const { error } = await supabase.from('recommendations').update({ status }).in('id', ids)
      if (error) throw error
    } catch {
      setLocalLists(before)
      toast(failMsg, 'error')
    }
  }

  const bulkArchive = () => bulkSetStatus('archived', "Couldn't archive. Check your connection and try again.")
  const bulkRestore = () => bulkSetStatus('new', "Couldn't restore. Check your connection and try again.")

  async function bulkDelete() {
    if (!confirm(`Delete ${selectedIds.size} recommendation${selectedIds.size !== 1 ? "s" : ""}?`)) return
    const ids = [...selectedIds]
    const before = localLists
    setLocalLists(prev => prev.map(list => ({
      ...list,
      recommendations: list.recommendations?.filter(r => !ids.includes(r.id)),
    })))
    clearSelect()
    const supabase = createClient()
    try {
      const { error } = await supabase.from('recommendations').delete().in('id', ids)
      if (error) throw error
    } catch {
      setLocalLists(before)
      toast("Couldn't delete. Check your connection and try again.", 'error')
    }
  }

  const cfg = selectedList ? CATEGORY_CONFIG[selectedList.category] : null

  return (
    <div className="min-h-screen bg-[#04071a] text-slate-100 relative flex flex-col">

      {/* Dynamic category blobs */}
      {(() => {
        const blobs = selectedList ? CATEGORY_BLOBS[selectedList.category] : CATEGORY_BLOBS.movies
        return (
          <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
            <div className="absolute top-[-15%] left-[-10%] w-[55%] h-[55%] rounded-full blur-[140px] transition-all duration-700"
              style={{ backgroundColor: blobs.a }} />
            <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[130px] transition-all duration-700"
              style={{ backgroundColor: blobs.b }} />
            <div className="absolute top-[35%] left-[45%] w-[25%] h-[30%] rounded-full blur-[100px] transition-all duration-700"
              style={{ backgroundColor: blobs.c }} />
          </div>
        )
      })()}

      {/* ── Pill navbar ── */}
      <header className="sticky top-0 z-50 flex justify-center pt-4 pb-2 px-4">
        <nav className="frost flex items-center gap-1 px-2 py-1.5 rounded-full shadow-xl shadow-black/30">
          <Link href="/" className="flex items-center gap-2 px-3 py-1.5 mr-1">
            <span className="w-6 h-6 rounded-md flex items-center justify-center text-white text-xs font-black bg-brand">R</span>
            <span className="text-sm font-bold tracking-tight text-white hidden sm:inline">Recommendly</span>
            <BetaBadge />
          </Link>
          <div className="w-px h-4 bg-white/10" />
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-white/12 text-white">
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Dashboard</span>
          </span>
          {/* Avatar + dropdown */}
          <div className="relative ml-1" ref={menuRef}>
            <button
              data-tour="account"
              onClick={() => setMenuOpen(o => !o)}
              className="flex items-center gap-1 pl-1 pr-1.5 py-1 rounded-full hover:bg-white/8 transition-all"
            >
              <div className="w-7 h-7 rounded-full overflow-hidden bg-white/10 border border-white/20 flex-shrink-0">
                <Avatar src={profile.avatar_url} seed={profile.username} size={28} />
              </div>
              <ChevronDown className={cn('w-3 h-3 text-slate-400 transition-transform', menuOpen && 'rotate-180')} />
            </button>

            {menuOpen && (
              <div className="frost-strong absolute right-0 top-full mt-2 w-52 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden animate-pop-in">
                <div className="px-4 py-3 border-b border-white/8">
                  <p className="text-sm font-semibold text-white truncate">{profile.display_name || profile.username}</p>
                  <p className="text-xs text-slate-500 truncate">@{profile.username}</p>
                </div>
                <div className="p-1.5 flex flex-col">
                  <Link
                    href={`/u/${profile.username}`}
                    target="_blank"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/8 transition-all"
                  >
                    <User className="w-4 h-4" /> My profile
                  </Link>
                  <Link
                    href="/dashboard/settings"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/8 transition-all"
                  >
                    <Settings className="w-4 h-4" /> Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-red-400 hover:bg-red-500/10 transition-all text-left"
                  >
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </nav>
      </header>

      <main className="relative z-10 flex-1 max-w-6xl mx-auto w-full px-4 py-6 flex flex-col gap-6">

        {/* ── Greeting + stats ── */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Hey, <span className="text-brand">{profile.display_name || profile.username}</span> 👋
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              {totalAll === 0
                ? 'No recommendations yet — share a link!'
                : <>{totalAll} recommendation{totalAll !== 1 ? 's' : ''}{totalNew > 0 && <span className="text-blue-400 ml-1">· {totalNew} new</span>}</>
              }
            </p>
            {/* Direct, visible route to your public profile — no digging in the menu */}
            <a
              href={`/u/${profile.username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="frost inline-flex items-center gap-1.5 mt-2.5 h-7 pl-2.5 pr-3 rounded-full text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-all hover:-translate-y-0.5"
            >
              <User className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-slate-500">rcmndly.com/u/</span><span className="text-white">{profile.username}</span>
              <ExternalLink className="w-3 h-3 text-slate-500" />
            </a>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => { setShowBadges(true); setUnseenBadges(0) }}
              data-tour="badges"
              title={unseenBadges > 0
                ? `${unseenBadges} new badge${unseenBadges !== 1 ? 's' : ''} — tap to see`
                : `Badges — ${badgeEarnedCount}/${BADGES.length} earned`}
              className="frost relative flex items-center gap-1.5 h-9 px-3.5 rounded-full text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-all hover:-translate-y-0.5"
            >
              <Trophy className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">{badgeEarnedCount}/{BADGES.length}</span>
              {unseenBadges > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[1.15rem] h-[1.15rem] px-1 flex items-center justify-center rounded-full bg-amber-400 text-black text-[10px] font-black leading-none border-2 border-[#04071a] shadow-lg animate-pop-in">
                  {unseenBadges}
                </span>
              )}
            </button>
            {localLists.length >= shelfLimit ? (
              <button
                data-tour="new-list"
                onClick={() => setShowInvite(true)}
                title={`You've used all ${shelfLimit} shelves — invite friends to unlock more`}
                className="flex items-center gap-1.5 h-9 px-4 text-white text-sm font-semibold rounded-full transition-all hover:-translate-y-0.5 shadow-[0_10px_30px_rgba(99,102,241,0.35)] bg-gradient-to-r from-indigo-600 to-violet-600"
              >
                <Lock className="w-3.5 h-3.5" /> Unlock more
              </button>
            ) : (
              <button
                data-tour="new-list"
                onClick={() => setShowCreate(true)}
                title={`${localLists.length}/${shelfLimit} shelves used`}
                className="flex items-center gap-1.5 h-9 px-4 text-white text-sm font-semibold rounded-full transition-all hover:-translate-y-0.5 shadow-[0_10px_30px_rgba(59,130,246,0.35)] hover:shadow-[0_14px_36px_rgba(59,130,246,0.45)] bg-brand"
              >
                <Plus className="w-4 h-4" /> New list
                <span className="text-[11px] font-bold text-white/70">{localLists.length}/{shelfLimit}</span>
              </button>
            )}
          </div>
        </div>

        {/* ── List tabs — always visible: the library exists even with no lists ── */}
        <div data-tour="tabs" className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => setSelectedId('library')}
              className={cn(
                'flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 border',
                selectedId === 'library'
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                  : 'frost text-slate-400 hover:bg-white/10 hover:text-white border-transparent'
              )}
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span>My library</span>
              {localLibrary.length > 0 && (
                <span className={cn('text-[10px] font-bold px-1.5 py-0.5 rounded-full', selectedId === 'library' ? 'bg-white/20' : 'bg-white/10')}>
                  {localLibrary.length}
                </span>
              )}
            </button>
            {localLists.map(list => {
              const c = CATEGORY_CONFIG[list.category]
              const TabIcon = CATEGORY_ICON[list.category]
              const newCount = list.recommendations?.filter(r => r.status === 'new').length ?? 0
              const isActive = selectedId === list.id
              return (
                <button
                  key={list.id}
                  onClick={() => setSelectedId(list.id)}
                  className={cn(
                    'flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 border',
                    isActive
                      ? `${c.bgColor} ${c.textColor} ${c.borderColor}`
                      : 'frost text-slate-400 hover:bg-white/10 hover:text-white border-transparent'
                  )}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  <span>{list.title}</span>
                  {newCount > 0 && (
                    <span className={cn('text-[10px] font-bold px-1.5 py-0.5 rounded-full', isActive ? 'bg-white/20' : 'bg-blue-600 text-white')}>
                      {newCount}
                    </span>
                  )}
                </button>
              )
            })}
        </div>

        {/* ── Library panel ── */}
        {selectedId === 'library' && (
          <LibraryView
            items={localLibrary}
            onAddClick={() => setShowAddLibrary(true)}
            onUpdate={updateLibraryItem}
            onDelete={deleteLibraryItem}
          />
        )}

        {/* ── Active list panel ── */}
        {selectedList && (
          <div className="frost-strong rounded-3xl p-4 sm:p-6 shadow-2xl shadow-black/40 flex flex-col gap-4">

            {/* List header */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-bold text-white">{selectedList.title}</h2>
                  <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full', cfg?.bgColor, cfg?.textColor)}>{cfg?.label}</span>
                </div>
                {selectedList.description && <p className="text-slate-500 text-xs mt-0.5">{selectedList.description}</p>}
              </div>
              <div data-tour="share" className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => setShowEdit(true)}
                  title="Edit list name, message or delete it"
                  aria-label="Edit list"
                  className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all hover:-translate-y-0.5"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                {/* Public recs toggle + info tooltip */}
                <div className="relative group/recstoggle">
                  <button
                    onClick={() => handleToggleRecsPublic(selectedList.id, !selectedList.recs_public)}
                    className={cn(
                      'flex items-center gap-1.5 h-8 px-3 rounded-full border text-xs font-semibold transition-all hover:-translate-y-0.5',
                      selectedList.recs_public
                        ? 'bg-green-500/10 border-green-500/30 text-green-400'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                    )}
                  >
                    <Eye className="w-3 h-3" />
                    <span className="hidden sm:inline">{selectedList.recs_public ? 'Public recs' : 'Private recs'}</span>
                  </button>

                  {/* Tooltip */}
                  <div className="absolute top-full right-0 mt-2 w-60 frost-strong rounded-xl p-3 shadow-2xl shadow-black/50 z-30 opacity-0 invisible group-hover/recstoggle:opacity-100 group-hover/recstoggle:visible transition-all duration-200 pointer-events-none">
                    <p className="text-xs font-semibold text-white mb-1">
                      {selectedList.recs_public ? 'Recommendations are public' : 'Recommendations are private'}
                    </p>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {selectedList.recs_public
                        ? 'Everyone who visits your public profile can see the titles people recommended to you in this list. Click to make them private.'
                        : 'Only you can see what people recommended. Click to show the titles on your public profile too.'}
                    </p>
                  </div>
                </div>
                {shareUrl && (
                  <button
                    onClick={() => setShowShare(true)}
                    title="Share to Instagram Story"
                    className="flex items-center gap-1.5 h-8 px-3 rounded-full border border-white/10 text-xs font-semibold text-slate-400 hover:text-white transition-all hover:-translate-y-0.5 bg-white/5 hover:bg-gradient-to-r hover:from-purple-600/30 hover:to-pink-600/30 hover:border-pink-500/30"
                  >
                    <Share2 className="w-3 h-3" />
                    <span className="hidden sm:inline">Share</span>
                  </button>
                )}
                {shareUrl && <CopyBtn url={shareUrl} />}
                {shareUrl && (
                  <a href={shareUrl} target="_blank" rel="noopener noreferrer" title="Open public page"
                    className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all hover:-translate-y-0.5">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {statsTotal > 0 && (
                  <button
                    data-tour="stats"
                    onClick={toggleStats}
                    title={showStats ? 'Hide stats' : 'Show stats'}
                    className={cn(
                      'w-8 h-8 rounded-full border flex items-center justify-center transition-all hover:-translate-y-0.5',
                      showStats
                        ? 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                    )}
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* ── Stats panel (user-toggleable) ── */}
            {statsTotal > 0 && showStats && (() => {
              const accent = CATEGORY_CONFIG[selectedList.category].color
              const caughtUp = Math.round((statsSeen / statsTotal) * 100)
              const maxDay = Math.max(1, ...activityDays)
              const avgRounded = statsAvgRating ? Math.round(Number(statsAvgRating)) : 0
              return (
                <div className="frost rounded-2xl overflow-hidden">
                  <div className="grid grid-cols-2 lg:grid-cols-4">

                    {/* Total */}
                    <div className="p-3.5">
                      <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1.5">Total</p>
                      <p className="text-2xl font-black text-white leading-none">{statsTotal}</p>
                      <p className="text-[10px] text-slate-500 mt-1.5">
                        {statsWeek > 0 ? <span style={{ color: accent }}>+{statsWeek} this week</span> : 'recommendations'}
                      </p>
                    </div>

                    {/* Caught up */}
                    <div className="p-3.5 border-l border-white/6">
                      <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1.5">Caught up</p>
                      <p className="text-2xl font-black leading-none" style={{ color: accent }}>{caughtUp}%</p>
                      <div className="h-1 rounded-full bg-white/8 overflow-hidden mt-2">
                        <div className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${caughtUp}%`, background: accent }} />
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">
                        {statsSeen} seen{statsNew > 0 && <span className="text-blue-400"> · {statsNew} new</span>}
                      </p>
                    </div>

                    {/* Avg rating */}
                    <div className="p-3.5 border-t lg:border-t-0 lg:border-l border-white/6">
                      <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1.5">Avg. rating</p>
                      <div className="flex items-center gap-2">
                        <p className="text-2xl font-black text-rose-400 leading-none">{statsAvgRating ?? '—'}</p>
                        <div className="flex gap-px">
                          {[1, 2, 3, 4, 5].map(h => (
                            <Heart key={h} className="w-2.5 h-2.5"
                              style={h <= avgRounded
                                ? { color: '#fb7185', fill: '#fb7185' }
                                : { color: 'rgba(255,255,255,0.15)' }} />
                          ))}
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1.5">{statsRated.length} rated</p>
                    </div>

                    {/* 14-day activity */}
                    <div className="p-3.5 border-t border-l lg:border-t-0 border-white/6">
                      <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1.5">Activity</p>
                      <div className="flex items-end gap-[3px] h-7">
                        {activityDays.map((n, i) => (
                          <div key={i} className="flex-1 rounded-[2px] transition-all"
                            style={{
                              height: `${n > 0 ? Math.max(22, (n / maxDay) * 100) : 10}%`,
                              background: n > 0 ? accent : 'rgba(255,255,255,0.07)',
                              opacity: n > 0 ? 0.45 + 0.55 * (n / maxDay) : 1,
                            }} />
                        ))}
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1.5">last 14 days</p>
                    </div>
                  </div>

                  {topRecommender && (
                    <div className="flex items-center gap-2 px-3.5 py-2 border-t border-white/6 bg-white/[0.02]">
                      <Users className="w-3 h-3 text-blue-400 flex-shrink-0" />
                      <p className="text-[11px] text-slate-400">
                        Top recommender: <span className="text-blue-400 font-medium">{topRecommender.name}</span>
                        <span className="text-slate-600 ml-1">({topRecommender.count}×)</span>
                      </p>
                    </div>
                  )}
                </div>
              )
            })()}

            {/* ── Search + filter bar ── */}
            {statsTotal > 0 && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                    <input
                      type="text" value={searchQ} onChange={e => setSearchQ(e.target.value)}
                      placeholder="Search by title, author, name..."
                      className="w-full h-9 pl-9 pr-8 rounded-full bg-white/5 border border-white/10 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/40 focus:bg-white/8 transition-all"
                    />
                    {searchQ && (
                      <button onClick={() => setSearchQ('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <button
                    onClick={() => setShowFilters(f => !f)}
                    className={cn('flex items-center gap-1.5 h-9 px-3.5 rounded-full border text-sm font-semibold transition-all hover:-translate-y-0.5',
                      showFilters ? 'bg-blue-600/20 border-blue-500/40 text-blue-300' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10')}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Filter</span>
                    {(filterRating > 0 || sortBy !== 'newest') && <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />}
                  </button>
                  {/* View mode switcher */}
                  <div className="flex items-center gap-0.5 h-9 rounded-full border border-white/10 bg-white/5 px-1">
                    {([
                      { mode: 'cards' as const,   icon: LayoutGrid, label: 'Cards'   },
                      { mode: 'list' as const,    icon: ListIcon,   label: 'List'    },
                      { mode: 'posters' as const, icon: Grid3X3,    label: 'Posters' },
                    ]).map(({ mode, icon: VIcon, label }) => (
                      <button key={mode} onClick={() => changeView(mode)} title={label}
                        className={cn('w-7 h-7 rounded-full flex items-center justify-center transition-all',
                          viewMode === mode ? 'bg-blue-600/30 text-blue-300' : 'text-slate-500 hover:text-white hover:bg-white/8'
                        )}>
                        <VIcon className="w-3.5 h-3.5" />
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => { setSelectMode(s => !s); if (selectMode) clearSelect() }}
                    className={cn('flex items-center gap-1.5 h-9 px-3.5 rounded-full border text-sm font-semibold transition-all hover:-translate-y-0.5',
                      selectMode ? 'bg-blue-600/20 border-blue-500/40 text-blue-300' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10')}
                  >
                    <CheckSquare className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Select</span>
                  </button>
                </div>

                {/* Filter panel */}
                {showFilters && (
                  <div className="flex flex-wrap items-center gap-3 px-4 py-3 rounded-2xl bg-white/4 border border-white/8">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">Min. rating:</span>
                      <div className="flex gap-1">
                        {[0,1,2,3,4,5].map(n => (
                          <button key={n} onClick={() => setFilterRating(n)}
                            className={cn('h-7 px-2.5 rounded-full text-xs font-semibold border transition-all',
                              filterRating === n ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' : 'bg-white/5 text-slate-500 hover:text-white border-white/8 hover:bg-white/10'
                            )}>
                            {n === 0 ? 'All' : `${n}♥`}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">Sort by:</span>
                      <select value={sortBy} onChange={e => setSortBy(e.target.value as typeof sortBy)}
                        className="h-7 bg-white/5 border border-white/10 text-xs font-semibold text-slate-300 rounded-full px-3 focus:outline-none hover:bg-white/10 transition-all cursor-pointer">
                        <option value="newest">Newest</option>
                        <option value="oldest">Oldest</option>
                        <option value="rating">Rating</option>
                        <option value="alpha">A–Z</option>
                      </select>
                    </div>
                    {(filterRating > 0 || sortBy !== 'newest') && (
                      <button onClick={() => { setFilterRating(0); setSortBy('newest') }}
                        className="text-xs text-slate-500 hover:text-red-400 transition-colors flex items-center gap-1">
                        <X className="w-3 h-3" /> Reset
                      </button>
                    )}
                  </div>
                )}

                {/* Bulk action bar */}
                {selectMode && (
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-blue-600/10 border border-blue-500/20">
                    <button onClick={selectAll} className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
                      Select all ({newRecs.length + doneRecs.length + archivedRecs.length})
                    </button>
                    <span className="text-slate-700">·</span>
                    <span className="text-xs text-slate-400">{selectedIds.size} selected</span>
                    {selectedIds.size > 0 && (
                      <>
                        <span className="flex-1" />
                        <button onClick={bulkArchive} className="flex items-center gap-1 h-7 px-3 rounded-full bg-green-500/10 hover:bg-green-500/20 border border-green-500/25 text-green-400 text-xs font-semibold transition-all hover:-translate-y-0.5">
                          <Check className="w-3 h-3" /> Archive
                        </button>
                        <button onClick={bulkRestore} className="flex items-center gap-1 h-7 px-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-xs font-semibold transition-all hover:-translate-y-0.5">
                          <ArchiveRestore className="w-3 h-3" /> Restore
                        </button>
                        <button onClick={bulkDelete} className="flex items-center gap-1 h-7 px-3 rounded-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-400 text-xs font-semibold transition-all hover:-translate-y-0.5">
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      </>
                    )}
                    <button onClick={clearSelect} className="p-1 text-slate-500 hover:text-white transition-colors ml-1">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Recs or empty */}
            {allRecs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/4 border border-white/8 flex items-center justify-center">
                  <Inbox className="w-7 h-7 text-slate-600" />
                </div>
                <div className="text-center">
                  <p className="text-slate-400 font-medium">No recommendations yet</p>
                  <p className="text-slate-600 text-sm mt-1">Share your link and wait for the first one!</p>
                </div>
                {shareUrl && <CopyBtn url={shareUrl} />}
              </div>
            ) : (newRecs.length === 0 && doneRecs.length === 0 && archivedRecs.length === 0 && (searchQ || filterRating > 0)) ? (
              <div className="text-center py-12">
                <p className="text-slate-500">No results for the current filter.</p>
                <button onClick={() => { setSearchQ(''); setFilterRating(0) }} className="text-xs text-blue-400 hover:text-blue-300 mt-2 transition-colors">Clear filters</button>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                {newRecs.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">New · {groupRecs(newRecs).length}</p>
                    <div className={cn(
                      viewMode === 'cards'   && 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4',
                      viewMode === 'list'    && 'flex flex-col gap-2',
                      viewMode === 'posters' && 'grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3',
                    )}>
                      {groupRecs(newRecs).map(g => {
                        const displayRec = { ...g.primary, recommender_name: joinNames(g.all) }
                        const notes = g.all.filter(r => r.recommender_note).map(r => ({ name: r.recommender_name, note: r.recommender_note! }))
                        const common = {
                          rec: displayRec, listCategory: selectedList.category,
                          onUpdate: (_id: string, patch: Partial<Recommendation>) => updateGroup(g.ids, patch),
                          onDelete: () => deleteGroup(g.ids),
                          onDone: () => markDoneGroup(g.ids, g.primary, selectedList.category),
                          selected: g.ids.every(id => selectedIds.has(id)),
                          onSelect: () => toggleSelectMany(g.ids),
                          selectMode,
                          groupCount: g.all.length,
                        }
                        if (viewMode === 'list')    return <RecRow key={g.primary.id} {...common} country={profile.country ?? 'US'} />
                        if (viewMode === 'posters') return <PosterTile key={g.primary.id} {...common} />
                        return <RecCard key={g.primary.id} {...common} country={profile.country ?? 'US'} groupNotes={notes} />
                      })}
                    </div>
                  </div>
                )}
                {newRecs.length === 0 && (doneRecs.length > 0 || archivedRecs.length > 0) && (
                  <div className="flex flex-col items-center py-8 gap-2">
                    <Check className="w-8 h-8 text-green-400/40" />
                    <p className="text-slate-600 text-sm">All caught up!</p>
                  </div>
                )}

                {/* ── Done — marked watched/read/played ── */}
                {doneRecs.length > 0 && (
                  <div>
                    <p className="flex items-center gap-2 text-xs font-bold text-green-500/70 uppercase tracking-widest mb-3">
                      <Check className="w-3.5 h-3.5" />
                      {CATEGORY_DONE[selectedList.category].done} · {groupRecs(doneRecs).length}
                    </p>
                    <div className={cn(
                      viewMode === 'cards'   && 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4',
                      viewMode === 'list'    && 'flex flex-col gap-2',
                      viewMode === 'posters' && 'grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3',
                    )}>
                      {groupRecs(doneRecs).map(g => {
                        const displayRec = { ...g.primary, recommender_name: joinNames(g.all) }
                        const notes = g.all.filter(r => r.recommender_note).map(r => ({ name: r.recommender_name, note: r.recommender_note! }))
                        const common = {
                          rec: displayRec, listCategory: selectedList.category,
                          onUpdate: (_id: string, patch: Partial<Recommendation>) => updateGroup(g.ids, patch),
                          onDelete: () => deleteGroup(g.ids),
                          onDone: () => markDoneGroup(g.ids, g.primary, selectedList.category),
                          selected: g.ids.every(id => selectedIds.has(id)),
                          onSelect: () => toggleSelectMany(g.ids),
                          selectMode,
                          groupCount: g.all.length,
                        }
                        if (viewMode === 'list')    return <RecRow key={g.primary.id} {...common} country={profile.country ?? 'US'} />
                        if (viewMode === 'posters') return <PosterTile key={g.primary.id} {...common} />
                        return <RecCard key={g.primary.id} {...common} country={profile.country ?? 'US'} groupNotes={notes} />
                      })}
                    </div>
                  </div>
                )}
                {archivedRecs.length > 0 && (
                  <div>
                    <button onClick={() => setArchiveOpen(o => !o)}
                      className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-400 uppercase tracking-widest mb-3 transition-colors">
                      <ArchiveRestore className="w-3.5 h-3.5" />
                      Archive · {groupRecs(archivedRecs).length}
                      <ChevronDown className={cn('w-3.5 h-3.5 transition-transform', archiveOpen && 'rotate-180')} />
                    </button>
                    {archiveOpen && (
                      <div className={cn('opacity-70',
                        viewMode === 'cards'   && 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4',
                        viewMode === 'list'    && 'flex flex-col gap-2',
                        viewMode === 'posters' && 'grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3',
                      )}>
                      {groupRecs(archivedRecs).map(g => {
                        const displayRec = { ...g.primary, recommender_name: joinNames(g.all) }
                        const notes = g.all.filter(r => r.recommender_note).map(r => ({ name: r.recommender_name, note: r.recommender_note! }))
                        const common = {
                          rec: displayRec, listCategory: selectedList.category,
                          onUpdate: (_id: string, patch: Partial<Recommendation>) => updateGroup(g.ids, patch),
                          onDelete: () => deleteGroup(g.ids),
                          onDone: () => markDoneGroup(g.ids, g.primary, selectedList.category),
                          selected: g.ids.every(id => selectedIds.has(id)),
                          onSelect: () => toggleSelectMany(g.ids),
                          selectMode,
                          groupCount: g.all.length,
                        }
                        if (viewMode === 'list')    return <RecRow key={g.primary.id} {...common} country={profile.country ?? 'US'} />
                        if (viewMode === 'posters') return <PosterTile key={g.primary.id} {...common} />
                        return <RecCard key={g.primary.id} {...common} country={profile.country ?? 'US'} groupNotes={notes} />
                      })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* No lists yet — hidden while the library panel is open */}
        {localLists.length === 0 && selectedId !== 'library' && (
          <div className="frost-strong rounded-3xl shadow-2xl shadow-black/40 flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-20 h-20 rounded-3xl bg-white/4 border border-white/8 flex items-center justify-center">
              <Inbox className="w-9 h-9 text-slate-600" />
            </div>
            <div className="text-center">
              <p className="text-white font-semibold text-lg">Create your first list</p>
              <p className="text-slate-500 text-sm mt-1 max-w-xs">Pick a category, share the link, and start collecting recommendations.</p>
            </div>
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-5 py-2.5 text-white font-semibold rounded-xl transition-all hover:-translate-y-0.5 shadow-[0_10px_30px_rgba(59,130,246,0.35)] bg-brand"
            >
              <Plus className="w-4 h-4" /> Create list
            </button>
          </div>
        )}

      </main>

      {showAddLibrary && (
        <AddLibraryModal
          country={profile.country ?? 'US'}
          onAdd={item => addLibraryItem(item)}
          onClose={() => setShowAddLibrary(false)}
        />
      )}
      {showBadges && (
        <BadgesModal
          stats={badgeStats}
          earnedDates={earnedDates}
          highlight={newBadges}
          onClose={() => setShowBadges(false)}
        />
      )}
      {showCreate && (
        <CreateListModal userId={profile.id} onClose={() => { setShowCreate(false); router.refresh() }} />
      )}
      {showShare && selectedList && shareUrl && (
        <ShareStoryModal list={selectedList} shareUrl={shareUrl} onClose={() => setShowShare(false)} />
      )}
      {showInvite && (
        <InviteModal
          username={profile.username}
          used={localLists.length}
          limit={shelfLimit}
          referrals={referralCount}
          onClose={() => setShowInvite(false)}
        />
      )}
      {showTour && (() => {
        const tourSteps: TourStep[] = [
          { title: 'Welcome to Recommendly 👋', desc: 'This is your recommendation inbox. Here’s a 30-second tour of everything that matters.' },
          { target: 'new-list', title: 'Create lists', desc: 'One list per topic — movies to watch, cafés to try. Each list gets its own short share link.' },
          { target: 'tabs', title: 'Your shelves', desc: 'Switch between your lists here, and open your Library — things you’ve already watched, read or played.' },
          { target: 'share', title: 'Share & control', desc: 'Copy the list link for friends (they don’t need an account), share it as an Instagram story, or make the recs public on your profile.' },
          { target: 'stats', title: 'Stats on demand', desc: 'Totals, ratings and a 14-day activity chart for this list. Toggle it off if you like it minimal.' },
          { target: 'badges', title: 'Earn badges', desc: 'Over 100 badges for collecting, rating and finishing recommendations. This counter keeps score.' },
          { target: 'account', title: 'Your account', desc: 'Your public profile, settings and sign-out live under your avatar.' },
          { title: 'That’s it — you’re ready', desc: 'Create a list, share the link, and watch the recommendations roll in.' },
        ]
        return (
          <OnboardingTour
            steps={tourSteps}
            finishLabel={localLists.length === 0 ? 'Create my first list' : 'Done'}
            onClose={() => endTour(false)}
            onFinish={() => endTour(true)}
          />
        )
      })()}
      {showEdit && selectedList && (
        <EditListModal
          list={selectedList}
          onClose={() => setShowEdit(false)}
          onSaved={patch => {
            setLocalLists(prev => prev.map(l => l.id === selectedList.id ? { ...l, ...patch } : l))
          }}
          onDeleted={() => {
            setLocalLists(prev => {
              const next = prev.filter(l => l.id !== selectedList.id)
              setSelectedId(next[0]?.id ?? null)
              return next
            })
            router.refresh()
          }}
        />
      )}
    </div>
  )
}


'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Copy, Check, Plus, ExternalLink, Trash2, ArchiveRestore,
  ChevronDown, Search, SlidersHorizontal, X, CheckSquare, Trophy, Eye,
  LayoutGrid, List as ListIcon, Grid3X3, Share2, Pencil, BookMarked, Lock,
  EyeOff
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Profile, RecommendationList, Recommendation, Category, LibraryItem } from '@/types'
import CreateListModal from './CreateListModal'
import ShareStoryModal from './ShareStoryModal'
import EditListModal from './EditListModal'
import BadgesModal from './BadgesModal'
import LibraryView from './library/LibraryView'
import OnboardingTour, { type TourStep } from './OnboardingTour'
import InviteModal from './InviteModal'
import SiteNav from '@/components/SiteNav'
import AddLibraryModal from './library/AddLibraryModal'
import { cn } from '@/lib/utils'
import Logo from '@/components/ui/Logo'
import CategoryBadge, { CategoryIconTile } from '@/components/ui/CategoryBadge'
import { toast } from '@/components/ui/Toaster'
import { CATEGORY_DONE } from '@/lib/categories'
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
    <button onClick={copy} aria-label="Copy link" className={cn(
      'group/act relative flex items-center gap-1.5 rounded-ui border font-semibold transition-colors',
      copied
        ? 'bg-success/10 border-success/40 text-success'
        : 'bg-transparent border-ink text-ink hover:bg-sunken',
      size === 'sm' ? 'h-8 px-3 text-xs' : 'h-9 px-3.5 text-[13px]'
    )}>
      {copied
        ? <Check className="w-4 h-4 flex-shrink-0" />
        : <Copy className="w-4 h-4 flex-shrink-0 transition-transform duration-200 group-hover/act:scale-110" />}
      <span className="whitespace-nowrap">{copied ? 'Copied' : 'Copy link'}</span>
      {size !== 'sm' && (
        <span className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-2 w-56 z-40
          rounded-ui border border-line bg-surface px-3 py-2 text-xs font-normal leading-relaxed
          text-ink-2 text-left shadow-lift
          opacity-0 translate-y-1 invisible
          group-hover/act:opacity-100 group-hover/act:translate-y-0 group-hover/act:visible
          transition-all duration-150">
          Copy the share link to send to friends. They can recommend without an account.
        </span>
      )}
    </button>
  )
}

/**
 * One action in the list header.
 *
 * These used to be five visually identical grey pills, two of them icon-only,
 * relying on the native `title` tooltip — which waits about a second and never
 * appears on touch. Each action now carries its own colour, a permanent label
 * and an instant tooltip explaining what it does.
 */
function ActionBtn({
  icon: Icon, label, tip, tone = 'neutral', active = false,
  onClick, href, iconMotion = '', tipAlign = 'center', sameTab = false,
}: {
  icon: React.ElementType
  label: string
  tip: string
  tone?: 'neutral' | 'green' | 'red'
  active?: boolean
  onClick?: () => void
  href?: string
  sameTab?: boolean
  iconMotion?: string
  tipAlign?: 'center' | 'right'
}) {
  const TONES = {
    neutral: 'bg-transparent border-line-firm text-ink hover:border-ink',
    green:   'bg-success/10 border-success/40 text-success',
    red:     'bg-transparent border-line-firm text-ink hover:text-danger hover:border-danger/50',
  }
  const cls = cn(
    'group/act relative flex items-center gap-1.5 h-9 px-3.5 rounded-ui border text-[13px] font-semibold transition-colors',
    TONES[active ? 'green' : tone]
  )
  const inner = (
    <>
      <Icon className={cn('w-4 h-4 flex-shrink-0 transition-transform duration-200', iconMotion)} />
      <span className="whitespace-nowrap">{label}</span>
      {/* Instant, readable, and works where a title attribute does not */}
      <span className={cn(
        'pointer-events-none absolute top-full mt-2 w-56 z-40',
        'rounded-ui border border-line bg-surface px-3 py-2 text-xs font-normal leading-relaxed',
        'text-ink-2 text-left shadow-lift',
        'opacity-0 translate-y-1 invisible',
        'group-hover/act:opacity-100 group-hover/act:translate-y-0 group-hover/act:visible',
        'transition-all duration-150',
        tipAlign === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2'
      )}>
        {tip}
      </span>
    </>
  )
  if (href && sameTab) return <Link href={href} aria-label={label} className={cls}>{inner}</Link>
  return href
    ? <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={cls}>{inner}</a>
    : <button type="button" onClick={onClick} aria-label={label} className={cls}>{inner}</button>
}

export interface RecommenderProfile {
  username: string
  display_name: string | null
  avatar_url: string | null
}

// ── Main DashboardView ───────────────────────────────────────────
export default function DashboardView({ profile, lists, library = [], earnedDates = {}, newBadges = [], recommenders = {}, shelfLimit = 2, referralCount = 0, unlimitedShelves = false }: {
  profile: Profile
  lists: RecommendationList[]
  library?: LibraryItem[]
  earnedDates?: Record<string, string>
  newBadges?: string[]
  recommenders?: Record<string, RecommenderProfile>
  shelfLimit?: number
  /** Admins have no shelf limit; see migration 025. */
  unlimitedShelves?: boolean
  referralCount?: number
}) {
  const router = useRouter()
  const [selectedId, setSelectedId] = useState<string | null>(lists[0]?.id ?? null)
  // Remembered so the library can hand the view back where it found it.
  // Written in an effect, not during render: a ref is not readable or writable
  // while rendering.
  const lastListId = useRef<string | null>(lists[0]?.id ?? null)
  useEffect(() => {
    if (selectedId && selectedId !== 'library') lastListId.current = selectedId
  }, [selectedId])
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

  useEffect(() => { setOrigin(window.location.origin) }, [])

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

  const hasRecs = allRecs.length > 0

  // Whether the library shows on the public profile (migration 027). Lives
  // here rather than in settings: it is the same kind of switch as a list's
  // "Recs public", and it belongs next to the thing it publishes.
  const [libraryPublic, setLibraryPublic] = useState(profile.library_public ?? false)
  async function handleToggleLibraryPublic(next: boolean) {
    const supabase = createClient()
    const prev = libraryPublic
    setLibraryPublic(next)   // optimistic, like every other mutation here
    try {
      const { error } = await supabase.from('profiles').update({ library_public: next }).eq('id', profile.id)
      if (error) throw error
      toast(next
        ? 'Your library is on your public profile.'
        : 'Your library is private again.', 'success')
    } catch {
      setLibraryPublic(prev)
      toast("Couldn't update your library. Check your connection and try again.", 'error')
    }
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
    toast(`${CATEGORY_DONE[category].done} and saved to your library.`, 'success')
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

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">

      <SiteNav initialProfile={profile} />

      {/* No `relative z-10` here any more. It existed to lift the content over
          the category blobs, and it created a stacking context that capped
          everything inside at z-index 10 — which is why the library's
          full-screen sheet could not paint over the nav at z-50, whatever
          z-index it asked for. The blobs are gone with the rest of them. */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 flex flex-col gap-6">

        {/* ── Header card — greeting, your link, quick actions ── */}
        {/* The link is the main thing; the inbox is the desk. */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-baseline gap-3">
              <h1 className="font-display font-bold text-ink text-[40px] leading-[44px]">Inbox</h1>
              <span className="font-mono text-xs text-ink-3">
                {totalAll === 0 ? 'empty' : <>{totalAll} total{totalNew > 0 && <> · <span className="text-brand-ink">{totalNew} new</span></>}</>}
              </span>
            </div>
            <p className="text-ink-2 text-[15px] mt-1">
              {totalAll === 0
                ? `Hi ${profile.display_name || profile.username}. Share a link to get your first recommendation.`
                : `Hi ${profile.display_name || profile.username}.`}
            </p>
            {/* Direct, visible route to your public profile, no digging in the menu */}
            <a
              href={`/u/${profile.username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-3 h-9 px-3 rounded-ui border border-line bg-surface font-mono text-[13px] hover:border-line-firm transition-colors"
            >
              <span><span className="text-ink-3">rcmndly.com/u/</span><span className="text-ink">{profile.username}</span></span>
              <ExternalLink className="w-3.5 h-3.5 text-ink-3" />
            </a>
          </div>
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap sm:flex-shrink-0">
            <button
              onClick={() => { setShowBadges(true); setUnseenBadges(0) }}
              data-tour="badges"
              title={unseenBadges > 0
                ? `${unseenBadges} new badge${unseenBadges !== 1 ? 's' : ''}, tap to see`
                : `Badges · ${badgeEarnedCount}/${BADGES.length} earned`}
              className="relative flex items-center gap-1.5 h-11 px-3.5 rounded-ui border border-line-firm text-sm font-semibold text-ink hover:border-ink transition-colors"
            >
              <Trophy className="w-4 h-4 text-ink-2" />
              <span className="hidden sm:inline font-mono text-[13px] font-normal">{badgeEarnedCount}/{BADGES.length}</span>
              {unseenBadges > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[1.15rem] h-[1.15rem] px-1 flex items-center justify-center rounded-full bg-brand font-mono text-[10px] leading-none border-2 border-paper animate-pop-in">
                  {unseenBadges}
                </span>
              )}
            </button>
            {!unlimitedShelves && localLists.length >= shelfLimit ? (
              <button
                data-tour="new-list"
                onClick={() => setShowInvite(true)}
                title={`You've used all ${shelfLimit} shelves. Invite friends to unlock more`}
                className="flex items-center gap-1.5 h-11 px-4 text-white text-[15px] font-semibold rounded-ui bg-brand hover:brightness-110 transition-[filter]"
              >
                <Lock className="w-3.5 h-3.5" /> Unlock more
              </button>
            ) : (
              <button
                data-tour="new-list"
                onClick={() => setShowCreate(true)}
                title={unlimitedShelves ? 'New list' : `${localLists.length}/${shelfLimit} shelves used`}
                className="flex items-center gap-1.5 h-11 px-4 text-white text-[15px] font-semibold rounded-ui bg-brand hover:brightness-110 transition-[filter]"
              >
                <Plus className="w-4 h-4" /> New list
                {/* No counter when there is nothing to count towards. */}
                {!unlimitedShelves && (
                  <span className="font-mono text-xs font-normal opacity-75">{localLists.length}/{shelfLimit}</span>
                )}
              </button>
            )}
          </div>
        </div>

        {/* ── List tabs — always visible: the library exists even with no lists ── */}
        <div data-tour="tabs" className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => setSelectedId('library')}
              aria-current={selectedId === 'library' ? 'page' : undefined}
              className={cn(
                'flex items-center gap-2 h-10 pl-2 pr-3.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 border bg-surface',
                selectedId === 'library' ? 'border-ink text-ink' : 'border-line text-ink-2 hover:text-ink hover:border-line-firm'
              )}
            >
              <span className="w-6 h-6 rounded-md bg-ink text-paper flex items-center justify-center"><BookMarked className="w-3.5 h-3.5" /></span>
              <span>My library</span>
              {localLibrary.length > 0 && (
                <span className="font-mono text-xs text-ink-3">{localLibrary.length}</span>
              )}
            </button>
            {localLists.map(list => {
              const newCount = list.recommendations?.filter(r => r.status === 'new').length ?? 0
              const isActive = selectedId === list.id
              return (
                <button
                  key={list.id}
                  onClick={() => setSelectedId(list.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-2 h-10 pl-2 pr-3.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 border bg-surface',
                    isActive ? 'border-ink text-ink' : 'border-line text-ink-2 hover:text-ink hover:border-line-firm'
                  )}
                >
                  <CategoryIconTile category={list.category} size={24} />
                  <span>{list.title}</span>
                  {newCount > 0 && (
                    <span className="flex items-center gap-1 font-mono text-xs text-ink-2">
                      <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-brand" />{newCount}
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
            isPublic={libraryPublic}
            onTogglePublic={handleToggleLibraryPublic}
            // Closing the phone's full-screen sheet goes back to the shelf that
            // was open before it, not to nothing.
            onClose={() => setSelectedId(lastListId.current ?? localLists[0]?.id ?? null)}
          />
        )}

        {/* ── Active list panel ── */}
        {selectedList && (
          <div className="bg-surface border border-line rounded-card p-4 sm:p-6 flex flex-col gap-5">

            {/* List header */}
            {/* relative + z-20 so the action tooltips, which hang below the row,
                paint over the search bar instead of behind it. A z-index on the
                tooltip alone does nothing: it only ranks inside this parent. */}
            <div className="relative z-20 flex items-center justify-between gap-3 flex-wrap">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-2xl sm:text-[28px] font-bold text-ink leading-tight">{selectedList.title}</h2>
                  <CategoryBadge category={selectedList.category} />
                </div>
                {selectedList.description && <p className="text-ink-2 text-sm mt-1">{selectedList.description}</p>}
              </div>
              <div data-tour="share" className="flex items-center gap-2 flex-wrap">
                <ActionBtn
                  icon={Pencil}
                  label="Edit"
                  tip="Rename this list, change the message friends see, or delete it."
                  onClick={() => setShowEdit(true)}
                  iconMotion="group-hover/act:-rotate-12"
                />

                <ActionBtn
                  icon={selectedList.recs_public ? Eye : EyeOff}
                  label={selectedList.recs_public ? 'Recs public' : 'Recs private'}
                  active={selectedList.recs_public}
                  tip={selectedList.recs_public
                    ? 'Anyone visiting your public profile can see the titles people recommended here. Click to hide them again.'
                    : 'Only you can see what people recommended. Click to show the titles on your public profile too.'}
                  onClick={() => handleToggleRecsPublic(selectedList.id, !selectedList.recs_public)}
                  iconMotion="group-hover/act:scale-110"
                />

                {shareUrl && (
                  <ActionBtn
                    icon={Share2}
                    label="Story"
                    tip="Generate a ready-made image for your Instagram story, with a spot for the link sticker."
                    onClick={() => setShowShare(true)}
                    iconMotion="group-hover/act:scale-110 group-hover/act:-rotate-12"
                  />
                )}

                {shareUrl && <CopyBtn url={shareUrl} />}

                {shareUrl && (
                  <ActionBtn
                    icon={ExternalLink}
                    label="Preview"
                    href={shareUrl}
                    tip="Open the page exactly as your friends see it when they follow your link."
                    iconMotion="group-hover/act:translate-x-0.5 group-hover/act:-translate-y-0.5"
                  />
                )}
              </div>
            </div>

            {/* ── Search + filter bar ── */}
            {hasRecs && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-3" />
                    <input
                      type="text" value={searchQ} onChange={e => setSearchQ(e.target.value)}
                      placeholder="Search by title, author, name..."
                      className="w-full h-10 pl-9 pr-8 rounded-ui bg-paper border border-line text-sm text-ink placeholder-ink-3 outline-none transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_var(--brand-wash)]"
                    />
                    {searchQ && (
                      <button onClick={() => setSearchQ('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-3 hover:text-ink">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <button
                    onClick={() => setShowFilters(f => !f)}
                    aria-pressed={showFilters}
                    className={cn('flex items-center gap-1.5 h-10 px-3.5 rounded-ui border text-sm font-medium transition-colors',
                      showFilters ? 'border-ink text-ink bg-paper' : 'border-line text-ink-2 hover:text-ink hover:border-line-firm')}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Filter</span>
                    {(filterRating > 0 || sortBy !== 'newest') && <span className="w-1.5 h-1.5 rounded-full bg-brand" />}
                  </button>
                  {/* View mode switcher */}
                  <div className="flex items-center gap-0.5 h-10 rounded-ui border border-line bg-paper px-1">
                    {([
                      { mode: 'cards' as const,   icon: LayoutGrid, label: 'Cards'   },
                      { mode: 'list' as const,    icon: ListIcon,   label: 'List'    },
                      { mode: 'posters' as const, icon: Grid3X3,    label: 'Posters' },
                    ]).map(({ mode, icon: VIcon, label }) => (
                      <button key={mode} onClick={() => changeView(mode)} title={label} aria-label={label} aria-pressed={viewMode === mode}
                        className={cn('w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
                          viewMode === mode ? 'bg-surface border border-line-firm text-ink' : 'text-ink-3 hover:text-ink'
                        )}>
                        <VIcon className="w-3.5 h-3.5" />
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => { setSelectMode(s => !s); if (selectMode) clearSelect() }}
                    aria-pressed={selectMode}
                    className={cn('flex items-center gap-1.5 h-10 px-3.5 rounded-ui border text-sm font-medium transition-colors',
                      selectMode ? 'border-ink text-ink bg-paper' : 'border-line text-ink-2 hover:text-ink hover:border-line-firm')}
                  >
                    <CheckSquare className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Select</span>
                  </button>
                </div>

                {/* Filter panel */}
                {showFilters && (
                  <div className="flex flex-wrap items-center gap-3 px-4 py-3 rounded-ui bg-paper border border-line">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-ink-3">Min. score:</span>
                      {/* Whole numbers only. Filtering to "at least 7.3" is a
                          question nobody asks, and eleven chips would not fit. */}
                      <div className="flex flex-wrap gap-1">
                        {[0, 2, 4, 6, 8, 9].map(n => {
                          const on = filterRating === n
                          return (
                            <button key={n} onClick={() => setFilterRating(n)}
                              aria-pressed={on}
                              className={cn('h-8 min-w-8 px-2.5 rounded-lg font-mono text-xs border transition-colors',
                                on ? 'bg-brand border-transparent' : 'bg-surface text-ink border-line hover:border-ink-3'
                              )}>
                              {n === 0 ? 'All' : `${n}+`}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-ink-3">Sort by:</span>
                      <select value={sortBy} onChange={e => setSortBy(e.target.value as typeof sortBy)}
                        className="h-8 bg-surface border border-line text-xs font-medium text-ink rounded-lg px-2.5 hover:border-ink-3 transition-colors cursor-pointer">
                        <option value="newest">Newest</option>
                        <option value="oldest">Oldest</option>
                        <option value="rating">Score</option>
                        <option value="alpha">A–Z</option>
                      </select>
                    </div>
                    {(filterRating > 0 || sortBy !== 'newest') && (
                      <button onClick={() => { setFilterRating(0); setSortBy('newest') }}
                        className="text-xs text-ink-3 hover:text-danger transition-colors flex items-center gap-1">
                        <X className="w-3 h-3" /> Reset
                      </button>
                    )}
                  </div>
                )}

                {/* Bulk action bar */}
                {selectMode && (
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-ui bg-brand-wash border border-brand/25">
                    <button onClick={selectAll} className="text-xs text-brand-ink hover:text-brand transition-colors">
                      Select all ({newRecs.length + doneRecs.length + archivedRecs.length})
                    </button>
                    <span className="text-ink-3">·</span>
                    <span className="text-xs text-ink-2">{selectedIds.size} selected</span>
                    {selectedIds.size > 0 && (
                      <>
                        <span className="flex-1" />
                        <button onClick={bulkArchive} className="flex items-center gap-1 h-8 px-3 rounded-lg border border-ink text-ink text-xs font-semibold hover:bg-surface transition-colors">
                          <Check className="w-3 h-3" /> Archive
                        </button>
                        <button onClick={bulkRestore} className="flex items-center gap-1 h-8 px-3 rounded-lg border border-line-firm text-ink text-xs font-semibold hover:bg-surface transition-colors">
                          <ArchiveRestore className="w-3 h-3" /> Restore
                        </button>
                        <button onClick={bulkDelete} className="flex items-center gap-1 h-8 px-3 rounded-lg bg-danger/10 hover:bg-danger/15 border border-danger/30 text-danger text-xs font-semibold transition-colors">
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      </>
                    )}
                    <button onClick={clearSelect} aria-label="Clear selection" className="p-1 text-ink-3 hover:text-ink transition-colors ml-1">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Recs or empty */}
            {allRecs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Logo size={48} />
                <div className="text-center">
                  <p className="text-ink font-semibold">No recommendations yet</p>
                  <p className="text-ink-2 text-sm mt-1">Share your link. The first one lands here.</p>
                </div>
                {shareUrl && <CopyBtn url={shareUrl} />}
              </div>
            ) : (newRecs.length === 0 && doneRecs.length === 0 && archivedRecs.length === 0 && (searchQ || filterRating > 0)) ? (
              <div className="text-center py-12">
                <p className="text-ink-2">Nothing matches this filter.</p>
                <button onClick={() => { setSearchQ(''); setFilterRating(0) }} className="text-xs text-brand-ink hover:text-brand mt-2 transition-colors">Clear filters</button>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                {newRecs.length > 0 && (
                  <div>
                    <div className="flex items-baseline gap-2.5 mb-3">
                      <h3 className="text-lg font-semibold text-ink">New</h3>
                      <span className="font-mono text-xs text-ink-3">{groupRecs(newRecs).length}</span>
                    </div>
                    <div className={cn(
                      viewMode === 'cards'   && 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4',
                      viewMode === 'list'    && 'flex flex-col rounded-card border border-line bg-surface overflow-hidden',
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
                        if (viewMode === 'list')    return <RecRow key={g.primary.id} {...common} recommenders={recommenders} />
                        if (viewMode === 'posters') return <PosterTile key={g.primary.id} {...common} />
                        return <RecCard key={g.primary.id} {...common} groupNotes={notes} recommenders={recommenders} />
                      })}
                    </div>
                  </div>
                )}
                {newRecs.length === 0 && (doneRecs.length > 0 || archivedRecs.length > 0) && (
                  <div className="flex flex-col items-center py-10 gap-2.5">
                    <span className="w-12 h-12 rounded-card border border-line flex items-center justify-center">
                      <Check className="w-6 h-6 text-success" />
                    </span>
                    <p className="text-ink font-semibold">All caught up</p>
                    <p className="text-ink-2 text-sm">Nothing new waiting for you.</p>
                  </div>
                )}

                {/* ── Done — marked watched/read/played ── */}
                {doneRecs.length > 0 && (
                  <div>
                    <div className="flex items-baseline gap-2.5 mb-3">
                      <h3 className="text-lg font-semibold text-ink">{CATEGORY_DONE[selectedList.category].done}</h3>
                      <span className="font-mono text-xs text-ink-3">{groupRecs(doneRecs).length}</span>
                    </div>
                    <div className={cn(
                      viewMode === 'cards'   && 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4',
                      viewMode === 'list'    && 'flex flex-col rounded-card border border-line bg-surface overflow-hidden',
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
                        if (viewMode === 'list')    return <RecRow key={g.primary.id} {...common} recommenders={recommenders} />
                        if (viewMode === 'posters') return <PosterTile key={g.primary.id} {...common} />
                        return <RecCard key={g.primary.id} {...common} groupNotes={notes} recommenders={recommenders} />
                      })}
                    </div>
                  </div>
                )}
                {archivedRecs.length > 0 && (
                  <div>
                    <button onClick={() => setArchiveOpen(o => !o)}
                      aria-expanded={archiveOpen}
                      className="flex items-baseline gap-2.5 mb-3 group/arch transition-colors">
                      <h3 className="text-lg font-semibold text-ink-2 group-hover/arch:text-ink transition-colors">Archive</h3>
                      <span className="font-mono text-xs text-ink-3">{groupRecs(archivedRecs).length}</span>
                      <ChevronDown className={cn('w-4 h-4 text-ink-3 transition-transform', archiveOpen && 'rotate-180')} />
                    </button>
                    {archiveOpen && (
                      <div className={cn('opacity-70',
                        viewMode === 'cards'   && 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4',
                        viewMode === 'list'    && 'flex flex-col rounded-card border border-line bg-surface overflow-hidden',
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
                        if (viewMode === 'list')    return <RecRow key={g.primary.id} {...common} recommenders={recommenders} />
                        if (viewMode === 'posters') return <PosterTile key={g.primary.id} {...common} />
                        return <RecCard key={g.primary.id} {...common} groupNotes={notes} recommenders={recommenders} />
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
          <div className="bg-surface border border-line rounded-card flex flex-col items-center justify-center py-24 px-6 gap-4">
            <Logo size={56} />
            <div className="text-center">
              <p className="font-display text-2xl font-bold text-ink">Create your first list</p>
              <p className="text-ink-2 text-[15px] mt-1 max-w-xs">Pick a category, share the link, and start collecting recommendations.</p>
            </div>
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 h-12 px-[22px] text-white text-[15px] font-semibold rounded-ui bg-brand hover:brightness-110 transition-[filter]"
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
          { title: 'Welcome to Recommendly', desc: 'This is your recommendation inbox. Here’s a 30-second tour of everything that matters.' },
          { target: 'new-list', title: 'Create lists', desc: 'One list per topic: movies to watch, cafés to try. Each list gets its own short share link.' },
          { target: 'tabs', title: 'Your shelves', desc: 'Switch between your lists here, and open your Library, the things you’ve already watched, read or played.' },
          { target: 'share', title: 'Share & control', desc: 'Copy the list link for friends (they don’t need an account), share it as an Instagram story, or make the recs public on your profile.' },
          { target: 'badges', title: 'Earn badges', desc: 'Over 100 badges for collecting, rating and finishing recommendations. This counter keeps score.' },
          { target: 'account', title: 'Your account', desc: 'Your public profile, settings and sign-out live under your avatar, top right.' },
          { title: 'That’s it, you’re ready', desc: 'Create a list, share the link, and watch the recommendations roll in.' },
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


'use client'
import { useState } from 'react'
import {
  LayoutDashboard, MessageSquare, Wrench, Users, Inbox, Layers, BookMarked,
  Bug, Lightbulb, Check, Trash2, TriangleAlert, ExternalLink, RotateCcw,
} from 'lucide-react'
import type { Category } from '@/types'
import { CATEGORY_META } from '@/lib/categories'
import { resolveFeedback, deleteFeedback } from './actions'
import { toast } from '@/components/ui/Toaster'
import AdminPanel from './AdminPanel'
import UsersPanel from './UsersPanel'
import { type AdminUserRow } from './actions'
import { cn } from '@/lib/utils'

export interface AdminStats {
  users: number
  users_7d: number
  recs: number
  recs_7d: number
  lists: number
  library: number
  feedback: number
  by_category: Record<string, number>
}

export interface FeedbackRow {
  id: string
  type: 'bug' | 'idea' | 'other'
  message: string
  email: string | null
  page: string | null
  created_at: string
  resolved: boolean
}

const FEEDBACK_STYLE = {
  bug:   { Icon: Bug,           accent: 'var(--cat-games)', label: 'Bug' },
  idea:  { Icon: Lightbulb,     accent: 'var(--cat-books)', label: 'Idea' },
  other: { Icon: MessageSquare, accent: 'var(--cat-movies)', label: 'Other' },
} as const

function fmtDate(iso: string) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

type Tab = 'overview' | 'users' | 'feedback' | 'maintenance'

export default function AdminTabs({ stats, feedback, feedbackAvailable, users, usersAvailable, maintenanceEnabled, maintenanceMode, maintenanceMessage }: {
  stats: AdminStats | null
  feedback: FeedbackRow[]
  feedbackAvailable: boolean
  users: AdminUserRow[]
  usersAvailable: boolean
  maintenanceEnabled: boolean
  maintenanceMode: 'maintenance' | 'coming_soon'
  maintenanceMessage: string
}) {
  const [tab, setTab] = useState<Tab>('overview')
  const [items, setItems] = useState(feedback)
  const unresolved = items.filter(f => !f.resolved).length

  async function toggleResolved(id: string, resolved: boolean) {
    const before = items
    setItems(prev => prev.map(f => f.id === id ? { ...f, resolved } : f))
    const res = await resolveFeedback(id, resolved)
    if (res.error) { setItems(before); toast(res.error, 'error') }
  }

  async function remove(id: string) {
    const before = items
    setItems(prev => prev.filter(f => f.id !== id))
    const res = await deleteFeedback(id)
    if (res.error) { setItems(before); toast(res.error, 'error') }
  }

  const TABS: { key: Tab; label: string; Icon: React.ElementType; badge?: number }[] = [
    { key: 'overview',    label: 'Overview',    Icon: LayoutDashboard },
    { key: 'users',       label: 'Users',       Icon: Users },
    { key: 'feedback',    label: 'Feedback',    Icon: MessageSquare, badge: unresolved },
    { key: 'maintenance', label: 'Maintenance', Icon: Wrench },
  ]

  const categoryRows = stats
    ? (Object.entries(stats.by_category) as [Category, number][])
        .filter(([cat]) => cat in CATEGORY_META)
        .sort((a, b) => b[1] - a[1])
    : []
  const maxCat = Math.max(1, ...categoryRows.map(([, c]) => c))

  return (
    <div className="flex flex-col gap-5">

      {/* ── Tab bar ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={cn(
              'flex items-center gap-2 h-9 px-3.5 rounded-full text-sm font-semibold whitespace-nowrap border transition-all flex-shrink-0',
              tab === t.key
                ? 'bg-brand/15 border-brand/40 text-brand-ink'
                : 'bg-sunken text-ink-2 border-line hover:bg-sunken hover:text-ink hover:border-line-firm'
            )}>
            <t.Icon className="w-3.5 h-3.5" />
            {t.label}
            {t.badge ? (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-400 text-black">{t.badge}</span>
            ) : null}
          </button>
        ))}
      </div>

      {/* ══ Overview ══ */}
      {tab === 'overview' && (
        stats ? (
          <div className="flex flex-col gap-2.5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                { Icon: Users,         label: 'Users',           value: stats.users,    delta: stats.users_7d, accent: 'var(--cat-movies)' },
                { Icon: Inbox,         label: 'Recommendations', value: stats.recs,     delta: stats.recs_7d,  accent: 'var(--cat-series)' },
                { Icon: Layers,        label: 'Lists',           value: stats.lists,    delta: null,           accent: 'var(--brand)' },
                { Icon: BookMarked,    label: 'Library items',   value: stats.library,  delta: null,           accent: 'var(--cat-books)' },
                { Icon: MessageSquare, label: 'Feedback',        value: stats.feedback, delta: null,           accent: 'var(--cat-music)' },
              ].map(t => (
                <div key={t.label} className="frost rounded-2xl p-4">
                  <div className="flex items-center gap-1.5 mb-2">
                    <t.Icon className="w-3.5 h-3.5" style={{ color: t.accent }} />
                    <p className="text-[10px] uppercase tracking-widest text-ink-3 font-bold">{t.label}</p>
                  </div>
                  <p className="text-2xl font-black text-ink leading-none">{t.value}</p>
                  {t.delta !== null && (
                    <p className="text-[10px] mt-1.5" style={{ color: t.delta > 0 ? t.accent : 'var(--ink-3)' }}>
                      {t.delta > 0 ? `+${t.delta} this week` : 'none this week'}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {categoryRows.length > 0 && (
              <div className="frost rounded-2xl p-4">
                <p className="text-[10px] uppercase tracking-widest text-ink-3 font-bold mb-3">Recommendations by category</p>
                <div className="flex flex-col gap-2.5">
                  {categoryRows.map(([cat, count]) => {
                    const m = CATEGORY_META[cat]
                    return (
                      <div key={cat} className="flex items-center gap-3">
                        <span className="flex items-center gap-1.5 w-24 flex-shrink-0">
                          <m.Icon className="w-3.5 h-3.5" style={{ color: m.accent }} />
                          <span className="text-xs font-semibold text-ink-2">{m.label}</span>
                        </span>
                        <div className="flex-1 h-2 rounded-full bg-sunken overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${(count / maxCat) * 100}%`, background: m.accent, opacity: 0.8 }} />
                        </div>
                        <span className="text-xs font-bold text-ink-2 w-8 text-right">{count}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <MigrationHint file="011_admin_stats.sql" what="Statistics need the admin_stats() function" />
        )
      )}

      {/* ══ Feedback ══ */}
      {tab === 'feedback' && (
        !feedbackAvailable ? (
          <MigrationHint file="012_feedback_admin.sql" what="Reading feedback needs the admin policies" />
        ) : items.length === 0 ? (
          <div className="frost rounded-2xl py-14 flex flex-col items-center gap-3">
            <MessageSquare className="w-7 h-7 text-ink-3" />
            <p className="text-ink-3 text-sm">No feedback yet</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {[...items].sort((a, b) => Number(a.resolved) - Number(b.resolved)).map(f => {
              const st = FEEDBACK_STYLE[f.type] ?? FEEDBACK_STYLE.other
              return (
                <div key={f.id}
                  className={cn('frost rounded-2xl p-4 transition-all', f.resolved && 'opacity-50')}>
                  <div className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-xl flex items-center justify-center border flex-shrink-0"
                      style={{ background: `color-mix(in srgb, ${st.accent} 7%, transparent)`, borderColor: `color-mix(in srgb, ${st.accent} 19%, transparent)` }}>
                      <st.Icon className="w-4 h-4" style={{ color: st.accent }} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: st.accent }}>{st.label}</span>
                        <span className="text-[10px] text-ink-3">{fmtDate(f.created_at)}</span>
                        {f.page && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-ink-3">
                            <ExternalLink className="w-2.5 h-2.5" />{f.page}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-ink leading-relaxed mt-1.5 whitespace-pre-wrap break-words">{f.message}</p>
                      {f.email && (
                        <a href={`mailto:${f.email}`} className="text-xs text-brand-ink hover:text-brand transition-colors mt-1.5 inline-block">
                          {f.email}
                        </a>
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5 flex-shrink-0">
                      <button
                        onClick={() => toggleResolved(f.id, !f.resolved)}
                        title={f.resolved ? 'Reopen' : 'Mark resolved'}
                        className={cn('flex items-center gap-1 h-7 px-2.5 rounded-full border text-[11px] font-bold transition-all hover:-translate-y-0.5',
                          f.resolved
                            ? 'bg-sunken border-line text-ink-2'
                            : 'bg-success/10 border-success/25 text-success hover:bg-success/20')}>
                        {f.resolved ? <><RotateCcw className="w-3 h-3" /> Reopen</> : <><Check className="w-3 h-3" /> Resolve</>}
                      </button>
                      <button
                        onClick={() => remove(f.id)}
                        title="Delete"
                        className="flex items-center justify-center h-7 rounded-full text-ink-3 hover:text-danger hover:bg-danger/10 transition-all">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )
      )}

      {/* ══ Users ══ */}
      {tab === 'users' && (
        <UsersPanel initialUsers={users} available={usersAvailable} />
      )}

      {/* ══ Maintenance ══ */}
      {tab === 'maintenance' && (
        <AdminPanel initialEnabled={maintenanceEnabled} initialMode={maintenanceMode} initialMessage={maintenanceMessage} />
      )}
    </div>
  )
}

function MigrationHint({ file, what }: { file: string; what: string }) {
  return (
    <div className="flex items-start gap-2 px-3.5 py-3 rounded-xl bg-warning/8 border border-warning/20">
      <TriangleAlert className="w-3.5 h-3.5 text-warning flex-shrink-0 mt-0.5" />
      <p className="text-xs text-ink-2 leading-relaxed">
        {what}. Run <span className="text-ink-2">supabase/migrations/{file}</span> in the Supabase SQL editor.
      </p>
    </div>
  )
}

'use client'
import { useState } from 'react'
import {
  LayoutDashboard, MessageSquare, Wrench, Users, Inbox, Layers, BookMarked,
  Bug, Lightbulb, Check, Trash2, TriangleAlert, ExternalLink, RotateCcw, Mail,
} from 'lucide-react'
import type { Category } from '@/types'
import { CATEGORY_META } from '@/lib/categories'
import { resolveFeedback, deleteFeedback } from './actions'
import { toast } from '@/components/ui/Toaster'
import AdminPanel from './AdminPanel'
import InboxPanel, { type InboundEmail } from './InboxPanel'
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
  bug:   { Icon: Bug,           accent: '#f87171', label: 'Bug' },
  idea:  { Icon: Lightbulb,     accent: '#fbbf24', label: 'Idea' },
  other: { Icon: MessageSquare, accent: '#60a5fa', label: 'Other' },
} as const

function fmtDate(iso: string) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

type Tab = 'overview' | 'inbox' | 'feedback' | 'maintenance'

export default function AdminTabs({ stats, feedback, feedbackAvailable, inbox, inboxAvailable, maintenanceEnabled, maintenanceMode, maintenanceMessage }: {
  stats: AdminStats | null
  feedback: FeedbackRow[]
  feedbackAvailable: boolean
  inbox: InboundEmail[]
  inboxAvailable: boolean
  maintenanceEnabled: boolean
  maintenanceMode: 'maintenance' | 'coming_soon'
  maintenanceMessage: string
}) {
  const [tab, setTab] = useState<Tab>('overview')
  const [items, setItems] = useState(feedback)
  const unresolved = items.filter(f => !f.resolved).length
  const unreadMail = inbox.filter(e => !e.is_read && !e.is_archived).length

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
    { key: 'inbox',       label: 'Inbox',       Icon: Mail, badge: unreadMail },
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
                ? 'bg-blue-600/15 border-blue-500/40 text-blue-300'
                : 'frost text-slate-400 hover:text-white hover:bg-white/10 border-transparent'
            )}>
            <t.Icon className="w-3.5 h-3.5" />
            {t.label}
            {t.badge ? (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/90 text-black">{t.badge}</span>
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
                { Icon: Users,         label: 'Users',           value: stats.users,    delta: stats.users_7d, accent: '#60a5fa' },
                { Icon: Inbox,         label: 'Recommendations', value: stats.recs,     delta: stats.recs_7d,  accent: '#a78bfa' },
                { Icon: Layers,        label: 'Lists',           value: stats.lists,    delta: null,           accent: '#818cf8' },
                { Icon: BookMarked,    label: 'Library items',   value: stats.library,  delta: null,           accent: '#fbbf24' },
                { Icon: MessageSquare, label: 'Feedback',        value: stats.feedback, delta: null,           accent: '#4ade80' },
              ].map(t => (
                <div key={t.label} className="frost rounded-2xl p-4">
                  <div className="flex items-center gap-1.5 mb-2">
                    <t.Icon className="w-3.5 h-3.5" style={{ color: t.accent }} />
                    <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">{t.label}</p>
                  </div>
                  <p className="text-2xl font-black text-white leading-none">{t.value}</p>
                  {t.delta !== null && (
                    <p className="text-[10px] mt-1.5" style={{ color: t.delta > 0 ? t.accent : '#475569' }}>
                      {t.delta > 0 ? `+${t.delta} this week` : 'none this week'}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {categoryRows.length > 0 && (
              <div className="frost rounded-2xl p-4">
                <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-3">Recommendations by category</p>
                <div className="flex flex-col gap-2.5">
                  {categoryRows.map(([cat, count]) => {
                    const m = CATEGORY_META[cat]
                    return (
                      <div key={cat} className="flex items-center gap-3">
                        <span className="flex items-center gap-1.5 w-24 flex-shrink-0">
                          <m.Icon className="w-3.5 h-3.5" style={{ color: m.accent }} />
                          <span className="text-xs font-semibold text-slate-300">{m.label}</span>
                        </span>
                        <div className="flex-1 h-2 rounded-full bg-white/6 overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${(count / maxCat) * 100}%`, background: m.accent, opacity: 0.8 }} />
                        </div>
                        <span className="text-xs font-bold text-slate-400 w-8 text-right">{count}</span>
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
            <MessageSquare className="w-7 h-7 text-slate-600" />
            <p className="text-slate-500 text-sm">No feedback yet</p>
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
                      style={{ background: `${st.accent}12`, borderColor: `${st.accent}30` }}>
                      <st.Icon className="w-4 h-4" style={{ color: st.accent }} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: st.accent }}>{st.label}</span>
                        <span className="text-[10px] text-slate-600">{fmtDate(f.created_at)}</span>
                        {f.page && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-slate-600">
                            <ExternalLink className="w-2.5 h-2.5" />{f.page}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed mt-1.5 whitespace-pre-wrap break-words">{f.message}</p>
                      {f.email && (
                        <a href={`mailto:${f.email}`} className="text-xs text-blue-400 hover:text-blue-300 transition-colors mt-1.5 inline-block">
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
                            ? 'bg-white/5 border-white/10 text-slate-400'
                            : 'bg-green-500/10 border-green-500/25 text-green-400 hover:bg-green-500/20')}>
                        {f.resolved ? <><RotateCcw className="w-3 h-3" /> Reopen</> : <><Check className="w-3 h-3" /> Resolve</>}
                      </button>
                      <button
                        onClick={() => remove(f.id)}
                        title="Delete"
                        className="flex items-center justify-center h-7 rounded-full text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all">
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

      {/* ══ Inbox ══ */}
      {tab === 'inbox' && (
        <InboxPanel emails={inbox} available={inboxAvailable} />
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
    <div className="flex items-start gap-2 px-3.5 py-3 rounded-xl bg-amber-500/8 border border-amber-500/20">
      <TriangleAlert className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
      <p className="text-xs text-slate-400 leading-relaxed">
        {what} — run <span className="text-slate-300">supabase/migrations/{file}</span> in the Supabase SQL editor.
      </p>
    </div>
  )
}

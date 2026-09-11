'use client'
import { useState } from 'react'
import { Search, Loader2, Pencil, Trash2, TriangleAlert, Bot, Sparkles, ShieldQuestion } from 'lucide-react'
import { adminListUsers, adminRenameUser, adminDeleteUser, adminAiScanUsernames, type AdminUserRow } from './actions'
import { usernameHasProfanity, containsProfanity } from '@/lib/profanity'
import { toast } from '@/components/ui/Toaster'
import { cn } from '@/lib/utils'

// Admin user management: search, spot offensive names (instant wordlist check
// + on-demand AI scan), force-rename to a neutral handle, or delete the
// account. Renames/deletes are enforced server-side (migration 021) and never
// touch admin accounts.

function fmtDate(iso: string) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: '2-digit' }).format(new Date(iso))
}

const neutralName = () => `user_${Math.random().toString(36).slice(2, 8)}`

export default function UsersPanel({ initialUsers, available }: {
  initialUsers: AdminUserRow[]
  available: boolean
}) {
  const [users, setUsers] = useState(initialUsers)
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [aiFlags, setAiFlags] = useState<Map<string, string>>(new Map())
  const [scanning, setScanning] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  async function search(q: string) {
    setQuery(q)
    setSearching(true)
    const res = await adminListUsers(q)
    setSearching(false)
    if (res.error) { toast(res.error, 'error'); return }
    setUsers(res.users ?? [])
  }

  async function scanWithAi() {
    setScanning(true)
    const res = await adminAiScanUsernames(users.map(u => ({ id: u.id, username: u.username, display_name: u.display_name })))
    setScanning(false)
    if (res.error) { toast(res.error, 'error'); return }
    setAiFlags(new Map((res.flagged ?? []).map(f => [f.id, f.reason])))
    toast(
      res.flagged && res.flagged.length > 0
        ? `AI flagged ${res.flagged.length} name${res.flagged.length !== 1 ? 's' : ''}`
        : 'AI scan clean — no suspicious names',
      'success'
    )
  }

  async function rename(u: AdminUserRow) {
    const next = neutralName()
    setBusyId(u.id)
    const res = await adminRenameUser(u.id, next)
    setBusyId(null)
    if (res.error) { toast(res.error, 'error'); return }
    setUsers(prev => prev.map(x => x.id === u.id ? { ...x, username: next, display_name: next } : x))
    toast(`Renamed to ${next}`, 'success')
  }

  async function remove(u: AdminUserRow) {
    setBusyId(u.id)
    const res = await adminDeleteUser(u.id)
    setBusyId(null)
    setConfirmDeleteId(null)
    if (res.error) { toast(res.error, 'error'); return }
    setUsers(prev => prev.filter(x => x.id !== u.id))
    toast(`Account @${u.username} deleted`, 'success')
  }

  if (!available) {
    return (
      <div className="flex items-start gap-2 px-3.5 py-3 rounded-xl bg-amber-500/8 border border-amber-500/20">
        <TriangleAlert className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-slate-400 leading-relaxed">
          User tools not available — run <span className="text-slate-300">supabase/migrations/021_admin_user_tools.sql</span> in the Supabase SQL editor.
        </p>
      </div>
    )
  }

  const flaggedCount = users.filter(u => usernameHasProfanity(u.username) || containsProfanity(u.display_name)).length

  return (
    <div className="flex flex-col gap-3">
      {/* Search + AI scan */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
          <input
            type="text" value={query}
            onChange={e => search(e.target.value)}
            placeholder="Search username, name or email…"
            className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500/40 transition-all"
          />
          {searching && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 animate-spin" />}
        </div>
        <button
          onClick={scanWithAi}
          disabled={scanning || users.length === 0}
          title="Ask AI to review the listed names for disguised or foreign-language offensive content"
          className="flex items-center gap-1.5 h-10 px-3.5 rounded-xl text-xs font-bold text-white transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 bg-gradient-to-r from-violet-600 to-purple-600 shadow-[0_8px_24px_rgba(139,92,246,0.3)]"
        >
          {scanning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Bot className="w-3.5 h-3.5" />}
          AI scan
        </button>
      </div>

      {/* Legend */}
      <p className="text-[11px] text-slate-600 flex items-center gap-3 px-1">
        <span className="flex items-center gap-1"><ShieldQuestion className="w-3 h-3 text-amber-400" /> word-filter match{flaggedCount > 0 && <strong className="text-amber-400">({flaggedCount})</strong>}</span>
        <span className="flex items-center gap-1"><Sparkles className="w-3 h-3 text-violet-400" /> AI-flagged{aiFlags.size > 0 && <strong className="text-violet-400">({aiFlags.size})</strong>}</span>
      </p>

      {/* Rows */}
      <div className="flex flex-col gap-1.5">
        {users.length === 0 && (
          <div className="frost rounded-2xl py-10 text-center text-sm text-slate-500">No users match.</div>
        )}
        {users.map(u => {
          const wordFlag = usernameHasProfanity(u.username) || containsProfanity(u.display_name)
          const aiReason = aiFlags.get(u.id)
          const isBusy = busyId === u.id
          return (
            <div key={u.id} className={cn(
              'frost rounded-2xl px-4 py-3 flex items-center gap-3',
              (wordFlag || aiReason) && 'ring-1',
              wordFlag && 'ring-amber-500/40',
              !wordFlag && aiReason && 'ring-violet-500/40'
            )}>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-white truncate flex items-center gap-1.5">
                  @{u.username}
                  {wordFlag && <ShieldQuestion className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />}
                  {aiReason && <Sparkles className="w-3.5 h-3.5 text-violet-400 flex-shrink-0" />}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {u.display_name && u.display_name !== u.username ? `${u.display_name} · ` : ''}{u.email}
                  {aiReason && <span className="text-violet-400"> · AI: {aiReason}</span>}
                </p>
                <p className="text-[10px] text-slate-600 mt-0.5">
                  joined {fmtDate(u.created_at)} · {u.list_count} lists · {u.rec_count} recs
                </p>
              </div>

              {confirmDeleteId === u.id ? (
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button onClick={() => setConfirmDeleteId(null)}
                    className="h-8 px-3 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-white/10 transition-all">
                    Keep
                  </button>
                  <button onClick={() => remove(u)} disabled={isBusy}
                    className="flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold text-white bg-red-600 hover:bg-red-500 transition-all disabled:opacity-50">
                    {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                    Delete forever
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button onClick={() => rename(u)} disabled={isBusy}
                    title="Force-rename to a neutral handle (user_xxxxxx)"
                    className="flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-white/10 transition-all disabled:opacity-50">
                    {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Pencil className="w-3.5 h-3.5" />}
                    Rename
                  </button>
                  <button onClick={() => setConfirmDeleteId(u.id)}
                    className="flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

'use client'
import { useState } from 'react'
import { Mail, MailOpen, Archive, Trash2, Send, Loader2, CornerUpLeft, Inbox } from 'lucide-react'
import { setInboundFlags, deleteInbound, replyToInbound } from './actions'
import { toast } from '@/components/ui/Toaster'
import { cn } from '@/lib/utils'

export interface InboundEmail {
  id: string
  from_address: string
  to_address: string | null
  subject: string | null
  text_body: string | null
  html_body: string | null
  received_at: string
  is_read: boolean
  is_archived: boolean
}

function fmtDate(iso: string) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

// Strip a display name out of "Name <addr@x>" for the compact list
function senderLabel(addr: string) {
  const m = addr.match(/^\s*"?([^"<]+?)"?\s*<([^>]+)>\s*$/)
  return m ? { name: m[1].trim(), email: m[2].trim() } : { name: addr, email: addr }
}

export default function InboxPanel({ emails, available }: { emails: InboundEmail[]; available: boolean }) {
  const [items, setItems] = useState(emails)
  const [openId, setOpenId] = useState<string | null>(null)
  const [reply, setReply] = useState('')
  const [sending, setSending] = useState(false)

  const active = items.filter(e => !e.is_archived)

  async function open(email: InboundEmail) {
    const next = openId === email.id ? null : email.id
    setOpenId(next)
    setReply('')
    if (next && !email.is_read) {
      setItems(prev => prev.map(e => e.id === email.id ? { ...e, is_read: true } : e))
      await setInboundFlags(email.id, { is_read: true })
    }
  }

  async function archive(id: string) {
    const before = items
    setItems(prev => prev.map(e => e.id === id ? { ...e, is_archived: true } : e))
    if (openId === id) setOpenId(null)
    const res = await setInboundFlags(id, { is_archived: true })
    if (res.error) { setItems(before); toast(res.error, 'error') }
  }

  async function remove(id: string) {
    const before = items
    setItems(prev => prev.filter(e => e.id !== id))
    if (openId === id) setOpenId(null)
    const res = await deleteInbound(id)
    if (res.error) { setItems(before); toast(res.error, 'error') }
  }

  async function sendReply(id: string) {
    if (!reply.trim()) return
    setSending(true)
    const res = await replyToInbound(id, reply)
    setSending(false)
    if (res.error) { toast(res.error, 'error'); return }
    toast('Reply sent', 'success')
    setReply('')
    setOpenId(null)
    setItems(prev => prev.map(e => e.id === id ? { ...e, is_read: true } : e))
  }

  if (!available) {
    return (
      <div className="flex items-start gap-2 px-3.5 py-3 rounded-xl bg-amber-500/8 border border-amber-500/20">
        <Inbox className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-slate-400 leading-relaxed">
          Inbox not set up yet — run <span className="text-slate-300">supabase/migrations/016_inbox.sql</span>,
          then enable Resend inbound receiving (see <span className="text-slate-300">supabase/email-templates/README</span>).
        </p>
      </div>
    )
  }

  if (active.length === 0) {
    return (
      <div className="frost rounded-2xl flex flex-col items-center justify-center py-16 gap-3">
        <div className="w-14 h-14 rounded-2xl bg-white/4 border border-white/8 flex items-center justify-center">
          <Inbox className="w-6 h-6 text-slate-600" />
        </div>
        <p className="text-sm text-slate-400">No mail yet — replies to <span className="text-slate-300">@rcmndly.com</span> will show up here.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {active.map(email => {
        const isOpen = openId === email.id
        const { name, email: addr } = senderLabel(email.from_address)
        return (
          <div key={email.id} className={cn('frost rounded-2xl overflow-hidden transition-all', !email.is_read && 'ring-1 ring-blue-500/30')}>
            {/* Row */}
            <button onClick={() => open(email)} className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.03] transition-colors">
              <span className="flex-shrink-0">
                {email.is_read
                  ? <MailOpen className="w-4 h-4 text-slate-600" />
                  : <Mail className="w-4 h-4 text-blue-400" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className={cn('text-sm truncate', email.is_read ? 'text-slate-300 font-medium' : 'text-white font-bold')}>{name}</span>
                  {email.to_address && <span className="text-[10px] text-slate-600 flex-shrink-0 hidden sm:inline">→ {email.to_address}</span>}
                </span>
                <span className={cn('block text-xs truncate', email.is_read ? 'text-slate-500' : 'text-slate-300')}>{email.subject || '(no subject)'}</span>
              </span>
              <span className="text-[10px] text-slate-600 flex-shrink-0">{fmtDate(email.received_at)}</span>
            </button>

            {/* Expanded */}
            {isOpen && (
              <div className="px-4 pb-4 border-t border-white/6">
                <p className="text-[11px] text-slate-500 pt-3 mb-2">
                  From <span className="text-slate-300">{addr}</span>
                </p>
                {email.html_body ? (
                  // Untrusted sender HTML — render in a sandboxed iframe with NO
                  // allow-scripts, so nothing from an email can run in the admin
                  // session. `allow-popups` only lets link clicks open a tab.
                  <iframe
                    sandbox="allow-popups"
                    srcDoc={`<base target="_blank"><div style="font:14px/1.6 -apple-system,Segoe UI,Arial,sans-serif;color:#0f172a;background:#fff;padding:12px">${email.html_body}</div>`}
                    className="w-full h-72 rounded-xl bg-white border border-white/8"
                    title="Email content"
                  />
                ) : (
                  <div className="rounded-xl bg-black/20 border border-white/8 p-3 max-h-72 overflow-y-auto modal-scroll">
                    <p className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">{email.text_body || '(empty)'}</p>
                  </div>
                )}

                {/* Reply */}
                <div className="mt-3">
                  <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 mb-1.5">
                    <CornerUpLeft className="w-3 h-3" /> Reply to {name}
                  </label>
                  <textarea
                    rows={3} value={reply} onChange={e => setReply(e.target.value)}
                    placeholder="Write your reply…"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500/40 transition-all resize-none"
                  />
                  <div className="flex items-center justify-between gap-2 mt-2">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => archive(email.id)}
                        className="flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-white/10 transition-all">
                        <Archive className="w-3.5 h-3.5" /> Archive
                      </button>
                      <button onClick={() => remove(email.id)}
                        className="flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all">
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                    <button onClick={() => sendReply(email.id)} disabled={sending || !reply.trim()}
                      className="flex items-center gap-1.5 h-8 px-4 rounded-lg text-xs font-bold text-white bg-brand transition-all hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0">
                      {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                      Send reply
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

'use client'
import { useState, useEffect } from 'react'
import { X, Copy, Check, Users, Gift, Lock } from 'lucide-react'
import { SHELF_PER_REFERRAL } from '@/lib/shelves'

// Referral / unlock-more-shelves modal. Shows the user's invite link and how
// many shelves they've unlocked. Each friend who signs up via the link and
// confirms their email unlocks +SHELF_PER_REFERRAL shelves.
export default function InviteModal({ username, used, limit, referrals, onClose }: {
  username: string
  used: number
  limit: number
  referrals: number
  onClose: () => void
}) {
  const [origin, setOrigin] = useState('')
  const [copied, setCopied] = useState(false)
  useEffect(() => { setOrigin(window.location.origin) }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const link = `${origin || 'https://rcmndly.com'}/auth/register?ref=${username}`
  const atLimit = used >= limit

  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch { /* clipboard blocked */ }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="relative frost-strong rounded-3xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden shadow-2xl shadow-black/50 animate-pop-in" onClick={e => e.stopPropagation()}>
        <div aria-hidden className="absolute -top-28 left-1/2 -translate-x-1/2 w-72 h-52 rounded-full blur-[90px] pointer-events-none" style={{ background: '#6366f1', opacity: 0.16 }} />

        {/* Header */}
        <div className="relative shrink-0 flex items-center justify-between px-5 sm:px-6 pt-5 sm:pt-6 pb-4">
          <div className="flex items-center gap-2">
            <Gift className="w-4 h-4 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">Unlock more shelves</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/10 transition-colors" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative overflow-y-auto modal-scroll px-5 sm:px-6 pb-5 sm:pb-6 flex flex-col gap-4">
          {/* Usage */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-sm font-semibold text-slate-300">Shelves</span>
              <span className={atLimit ? 'text-sm font-black text-amber-400' : 'text-sm font-black text-white'}>{used} / {limit}</span>
            </div>
            <div className="h-2 rounded-full bg-white/8 overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (used / limit) * 100)}%`, background: atLimit ? '#f59e0b' : 'linear-gradient(90deg,#2563eb,#7c3aed)' }} />
            </div>
            <p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1.5">
              <Users className="w-3 h-3" />
              {referrals === 0
                ? 'No friends joined yet'
                : <>{referrals} friend{referrals !== 1 ? 's' : ''} joined · +{referrals * SHELF_PER_REFERRAL} shelves unlocked</>}
            </p>
          </div>

          <p className="text-sm text-slate-400 leading-relaxed">
            {atLimit
              ? <>You&rsquo;ve used all your shelves. Invite a friend — when they sign up and confirm their email, you both get going and you unlock <strong className="text-white">+{SHELF_PER_REFERRAL} shelves</strong>.</>
              : <>Want more shelves? Every friend who joins with your link unlocks <strong className="text-white">+{SHELF_PER_REFERRAL}</strong>.</>}
          </p>

          {/* Invite link */}
          <div>
            <p className="text-[10px] uppercase tracking-widest text-slate-600 font-bold mb-1.5">Your invite link</p>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 pl-3.5 pr-1.5 py-1.5">
              <span className="flex-1 min-w-0 text-sm text-slate-300 truncate">{link.replace(/^https?:\/\//, '')}</span>
              <button onClick={copy}
                className="flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold text-white bg-brand transition-all hover:-translate-y-0.5 flex-shrink-0">
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-600 flex items-center gap-1.5 leading-relaxed">
            <Lock className="w-3 h-3 flex-shrink-0" />
            Friends only count once they confirm their email.
          </p>
        </div>
      </div>
    </div>
  )
}

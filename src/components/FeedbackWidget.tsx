'use client'
import { useState, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { MessageSquarePlus, X, Bug, Lightbulb, MessageCircle, Check } from 'lucide-react'
import { cn, desktopAutoFocus } from '@/lib/utils'

type FType = 'bug' | 'idea' | 'other'

const TYPES: { key: FType; label: string; icon: React.ElementType; accent: string }[] = [
  { key: 'bug',   label: 'Bug',   icon: Bug,           accent: '#f87171' },
  { key: 'idea',  label: 'Idea',  icon: Lightbulb,     accent: '#fbbf24' },
  { key: 'other', label: 'Other', icon: MessageCircle, accent: '#60a5fa' },
]

export default function FeedbackWidget() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<FType>('bug')
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const openedAt = useRef(0)

  // Keep the promo reel clean for screen recording
  if (pathname?.startsWith('/promo')) return null

  function openModal() {
    openedAt.current = Date.now()
    setOpen(true)
  }

  // Ignore the backdrop "ghost click" that mobile fires right after opening.
  function onBackdrop() {
    if (Date.now() - openedAt.current < 400) return
    close()
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!message.trim()) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, message, email: email || null, page: pathname }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => null)
        setError(data?.error ?? 'Something went wrong.')
        setLoading(false)
        return
      }
      setSent(true)
    } catch {
      setError('Network error. Please try again.')
      setLoading(false)
    }
  }

  function close() {
    setOpen(false)
    // Reset after the close animation
    setTimeout(() => {
      setSent(false); setMessage(''); setEmail(''); setType('bug'); setError(''); setLoading(false)
    }, 200)
  }

  return (
    // Wrapper div: keeps the fixed elements from being direct <body> children
    // (a global `body > *` rule forces position:relative, which would break `fixed`).
    <div>
      {/* Floating launcher */}
      {!open && (
        <button
          onClick={openModal}
          aria-label="Send feedback"
          className="flex items-center gap-2 px-4 py-3 rounded-full text-white text-sm font-bold shadow-2xl shadow-blue-900/50 transition-all hover:-translate-y-0.5 hover:shadow-blue-900/60"
          style={{ position: 'fixed', bottom: 'calc(1rem + env(safe-area-inset-bottom))', right: '1rem', zIndex: 60, background: 'linear-gradient(120deg, #2563eb, #7c3aed)' }}
        >
          <MessageSquarePlus className="w-5 h-5" />
          Feedback
        </button>
      )}

      {/* Modal — classic centered window */}
      {open && (
        <div
          className="flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          style={{ position: 'fixed', inset: 0, zIndex: 70 }}
          onClick={onBackdrop}
        >
          <div
            className="frost-strong w-full max-w-md rounded-3xl p-5 sm:p-6 shadow-2xl shadow-black/60 animate-pop-in"
            onClick={e => e.stopPropagation()}
          >
            {sent ? (
              <div className="flex flex-col items-center text-center py-6 gap-3">
                <div className="w-12 h-12 rounded-2xl bg-green-500/15 border border-green-500/30 flex items-center justify-center">
                  <Check className="w-6 h-6 text-green-400" />
                </div>
                <h3 className="text-lg font-bold text-white">Thank you!</h3>
                <p className="text-sm text-slate-400">Your feedback helps shape Recommendly. 🙌</p>
                <button onClick={close} className="mt-2 text-sm text-blue-400 hover:text-blue-300 transition-colors">Close</button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-white">Send feedback</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Found a bug or have an idea? We&apos;re in beta — tell us.</p>
                  </div>
                  <button onClick={close} className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/10 transition-all">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={submit} className="flex flex-col gap-3">
                  {/* Type toggle */}
                  <div className="grid grid-cols-3 gap-2">
                    {TYPES.map(t => {
                      const active = type === t.key
                      return (
                        <button
                          key={t.key} type="button" onClick={() => setType(t.key)}
                          className={cn(
                            'flex items-center justify-center gap-1.5 py-2 rounded-xl border text-sm font-medium transition-all',
                            active ? 'text-white' : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
                          )}
                          style={active ? { background: `${t.accent}22`, borderColor: `${t.accent}55`, color: t.accent } : undefined}
                        >
                          <t.icon className="w-4 h-4" /> {t.label}
                        </button>
                      )
                    })}
                  </div>

                  <textarea
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    rows={4}
                    maxLength={2000}
                    ref={desktopAutoFocus}
                    placeholder={type === 'bug' ? 'What went wrong? What did you expect to happen?' : 'Tell us what you think…'}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500/50 transition-all resize-none"
                  />

                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Your email (optional, if you want a reply)"
                    className="w-full h-11 px-4 rounded-xl bg-white/5 border border-white/10 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500/50 transition-all"
                  />

                  {error && <p className="text-xs text-red-400">{error}</p>}

                  <button
                    type="submit"
                    disabled={loading || !message.trim()}
                    className="w-full py-3 rounded-xl text-white text-sm font-bold transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 shadow-[0_10px_30px_rgba(59,130,246,0.35)] bg-brand"
                  >
                    {loading ? 'Sending…' : 'Send feedback'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

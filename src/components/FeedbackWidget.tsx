'use client'
import { useState, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { MessageSquarePlus, X, Bug, Lightbulb, MessageCircle, Check, Send } from 'lucide-react'
import { cn, desktopAutoFocus } from '@/lib/utils'

type FType = 'bug' | 'idea' | 'other'

const TYPES: { key: FType; label: string; icon: React.ElementType }[] = [
  { key: 'bug',   label: 'Bug',   icon: Bug },
  { key: 'idea',  label: 'Idea',  icon: Lightbulb },
  { key: 'other', label: 'Other', icon: MessageCircle },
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
          // Neutral, not cobalt: it sits on every page, and cobalt belongs to
          // the one main action of whichever page that is.
          className="flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-surface border border-line-firm text-ink text-[13px] font-semibold shadow-lift transition-colors hover:border-ink"
          style={{ position: 'fixed', bottom: 'calc(1rem + env(safe-area-inset-bottom))', right: '1rem', zIndex: 60 }}
        >
          <MessageSquarePlus className="w-4 h-4" />
          Feedback
        </button>
      )}

      {/* Modal — classic centered window */}
      {open && (
        <div
          className="flex items-center justify-center p-4 bg-ink/40"
          style={{ position: 'fixed', inset: 0, zIndex: 70 }}
          onClick={onBackdrop}
        >
          <div
            className="bg-surface border border-line shadow-lift w-full max-w-md rounded-card p-5 sm:p-6 animate-pop-in"
            onClick={e => e.stopPropagation()}
          >
            {sent ? (
              <div className="flex flex-col items-center text-center py-6 gap-3">
                <div
                  className="w-12 h-12 rounded-ui border flex items-center justify-center"
                  style={{
                    background: 'color-mix(in srgb, var(--success) 12%, transparent)',
                    borderColor: 'color-mix(in srgb, var(--success) 32%, transparent)',
                  }}
                >
                  <Check className="w-6 h-6" style={{ color: 'var(--success)' }} />
                </div>
                <h3 className="font-display text-2xl font-bold text-ink">Thank you</h3>
                <p className="text-sm text-ink-2">Your feedback helps shape Recommendly.</p>
                <button onClick={close} className="mt-2 min-h-11 px-5 rounded-ui border border-ink text-sm font-semibold text-ink hover:bg-sunken transition-colors">Close</button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-ink">Tell us what you think</h3>
                    <p className="text-sm text-ink-2 mt-0.5">Found a bug or have an idea? We&rsquo;re in beta.</p>
                  </div>
                  <button onClick={close} aria-label="Close" className="p-1.5 rounded-lg text-ink-3 hover:text-ink hover:bg-sunken transition-all">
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
                            'flex items-center justify-center gap-1.5 h-10 rounded-ui border text-[13px] font-semibold transition-colors',
                            active
                              ? 'text-ink border-ink bg-paper'
                              : 'bg-surface text-ink-2 border-line hover:border-line-firm'
                          )}
                          aria-pressed={active}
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
                    placeholder={type === 'bug' ? 'What happened, and what did you expect instead?' : 'What would help?'}
                    className="w-full px-4 py-3 resize-none rounded-ui bg-surface border border-line-firm text-ink placeholder-ink-3 text-sm outline-none transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_var(--brand-wash)]"
                  />

                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Email · optional, only if you want a reply"
                    className="w-full h-11 px-4 rounded-ui bg-surface border border-line-firm text-ink placeholder-ink-3 text-sm outline-none transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_var(--brand-wash)]"
                  />

                  {error && <p className="text-sm text-danger">{error}</p>}

                  <button
                    type="submit"
                    disabled={loading || !message.trim()}
                    className="w-full min-h-12 rounded-ui flex items-center justify-center gap-2 text-white text-[15px] font-semibold bg-brand transition-[filter] hover:brightness-110 disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    {loading ? 'Sending…' : 'Send'}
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

'use client'
import { useState, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { MessageSquarePlus, X, Bug, Lightbulb, MessageCircle, Check, Send } from 'lucide-react'
import { cn, desktopAutoFocus } from '@/lib/utils'

type FType = 'bug' | 'idea' | 'other'

// The accents are category hues, so they follow the theme. The previous
// values were fixed dark-mode colours and washed out on paper.
const TYPES: { key: FType; label: string; icon: React.ElementType; accent: string | null }[] = [
  { key: 'bug',   label: 'Bug',   icon: Bug,           accent: 'var(--cat-games)' },
  { key: 'idea',  label: 'Idea',  icon: Lightbulb,     accent: 'var(--cat-movies)' },
  { key: 'other', label: 'Other', icon: MessageCircle, accent: null },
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
          className="bg-brand flex items-center gap-1.5 h-9 px-3.5 rounded-full text-white text-[13px] font-bold shadow-lift transition-transform hover:-translate-y-0.5"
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
            className="frost-strong w-full max-w-md rounded-card p-5 sm:p-6 animate-pop-in"
            onClick={e => e.stopPropagation()}
          >
            {sent ? (
              <div className="flex flex-col items-center text-center py-6 gap-3">
                <div
                  className="w-12 h-12 rounded-ui border flex items-center justify-center"
                  style={{
                    background: 'color-mix(in srgb, var(--cat-music) 12%, transparent)',
                    borderColor: 'color-mix(in srgb, var(--cat-music) 32%, transparent)',
                  }}
                >
                  <Check className="w-6 h-6" style={{ color: 'var(--cat-music)' }} />
                </div>
                <h3 className="text-lg font-black text-ink">Thank you</h3>
                <p className="text-sm text-ink-2">Your feedback helps shape Recommendly.</p>
                <button onClick={close} className="mt-2 text-sm font-bold text-brand hover:opacity-80 transition-opacity">Close</button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-black text-ink">Tell us what you think</h3>
                    <p className="text-xs text-ink-2 mt-0.5">Found a bug or have an idea? We&rsquo;re in beta.</p>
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
                            'flex items-center justify-center gap-1.5 h-9 rounded-ui border text-[13px] font-bold transition-colors',
                            active
                              ? 'text-ink border-line-firm bg-sunken'
                              : 'bg-surface text-ink-2 border-line-firm hover:bg-sunken'
                          )}
                          style={active && t.accent
                            ? {
                                background: `color-mix(in srgb, ${t.accent} 12%, transparent)`,
                                borderColor: `color-mix(in srgb, ${t.accent} 32%, transparent)`,
                                color: t.accent,
                              }
                            : undefined}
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

                  {error && <p className="text-xs text-danger">{error}</p>}

                  <button
                    type="submit"
                    disabled={loading || !message.trim()}
                    className="w-full h-11 rounded-ui flex items-center justify-center gap-2 text-white text-sm font-bold bg-brand shadow-lift transition-transform hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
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

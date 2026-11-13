'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Loader2, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

type Status = 'idle' | 'checking' | 'available' | 'taken' | 'invalid'

export default function UsernameChecker() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  // Guards against out-of-order responses: only the latest query may set status.
  const latestQuery = useRef('')

  useEffect(() => {
    latestQuery.current = username
    if (debounce.current) clearTimeout(debounce.current)
    abortRef.current?.abort()

    if (!username) { setStatus('idle'); return }
    if (username.length < 3) { setStatus('invalid'); return }
    if (!/^[a-z0-9_]+$/.test(username)) { setStatus('invalid'); return }

    setStatus('checking')
    debounce.current = setTimeout(async () => {
      const controller = new AbortController()
      abortRef.current = controller
      try {
        const res = await fetch(`/api/check-username?username=${encodeURIComponent(username)}`,
          { signal: controller.signal })
        const data = await res.json()
        // Ignore if the input changed while this request was in flight
        if (latestQuery.current !== username) return
        setStatus(data.available ? 'available' : 'taken')
      } catch {
        if (latestQuery.current === username) setStatus('idle')
      }
    }, 450)
  }, [username])

  function handleClaim() {
    // Only navigate when we're certain the name is free
    if (status !== 'available') return
    router.push(`/auth/register?username=${encodeURIComponent(username)}`)
  }

  const ready = status === 'available'

  return (
    <div className="w-full">
      {/* autoComplete="off" on the form as well as the field: Safari decides
          whether to offer a password per form, not per input, and a lone
          text field next to a submit button is exactly what it reads as the
          first step of a sign-up. */}
      <form
        onSubmit={e => { e.preventDefault(); handleClaim() }}
        autoComplete="off"
        className="flex flex-col gap-2"
      >
        <label htmlFor="claim-handle" className="text-sm font-semibold text-ink">Pick your link</label>
        <div className="flex gap-2">
          {/* The manual's field: the address and the name are one line of mono
              in one box, so the prefix can never drift out of line with the
              typed text the way an absolutely placed label did. */}
          <div className={cn(
            'flex items-center flex-1 min-w-0 min-h-12 px-3.5 rounded-ui bg-surface transition-[border-color,box-shadow]',
            status === 'taken'
              ? 'border-[1.5px] border-danger'
              : 'border border-line-firm focus-within:border-brand focus-within:shadow-[0_0_0_3px_var(--brand-wash)]'
          )}>
            <span className="font-mono text-[15px] text-ink-3 select-none flex-shrink-0">
              <span className="hidden sm:inline">rcmndly.com</span>/u/
            </span>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleClaim() } }}
              placeholder="yourname"
              maxLength={30}
              aria-invalid={status === 'taken' || undefined}
              aria-describedby="claim-status"
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
              enterKeyHint="go"
              // Nothing here is a credential. The name avoids the words Safari
              // and the password managers pattern-match on, and each manager
              // gets the opt-out flag it actually reads.
              name="handle"
              id="claim-handle"
              autoComplete="off"
              data-1p-ignore
              data-lpignore="true"
              data-bwignore
              data-form-type="other"
              className="flex-1 min-w-0 h-11 bg-transparent border-0 outline-none font-mono text-[15px] text-ink placeholder-ink-3"
            />
            <span className="flex-shrink-0 w-4">
              {status === 'checking' && <Loader2 className="w-4 h-4 text-ink-3 animate-spin" />}
              {status === 'available' && <Check className="w-4 h-4 text-success" />}
            </span>
          </div>

          <button
            type="submit"
            disabled={!ready}
            className="min-h-12 px-[22px] rounded-ui font-semibold text-[15px] flex-shrink-0 bg-brand transition-[filter,opacity]
              enabled:hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Claim it
          </button>
        </div>
      </form>

      {/* Fixed height so the layout does not jump as the status changes */}
      <div id="claim-status" aria-live="polite" className="min-h-[22px] mt-2 text-left">
        {status === 'available' && (
          <p className="text-sm text-success">@{username} is free. Take it.</p>
        )}
        {status === 'taken' && (
          <p className="flex items-center gap-1.5 text-sm text-danger"><AlertCircle className="w-4 h-4" /> Already taken. Try another.</p>
        )}
        {status === 'invalid' && username.length > 0 && (
          <p className="text-sm text-ink-2">At least 3 characters: letters, numbers and _ only.</p>
        )}
      </div>
    </div>
  )
}

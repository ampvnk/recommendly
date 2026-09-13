'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Check, X, Loader2 } from 'lucide-react'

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
      {/* One row, no card and no label: the placeholder already says what the
          field is for, and the manual keeps the ask to a single gesture. */}
      {/* autoComplete="off" on the form as well as the field: Safari decides
          whether to offer a password per form, not per input, and a lone
          text field next to a submit button is exactly what it reads as the
          first step of a sign-up. */}
      <form
        onSubmit={e => { e.preventDefault(); handleClaim() }}
        autoComplete="off"
        className="flex gap-2"
      >
        <div className="relative flex-1 min-w-0">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-3 text-sm font-medium pointer-events-none select-none">
            <span className="hidden sm:inline">rcmndly.com</span>/u/
          </span>
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleClaim() } }}
            placeholder="yourname"
            maxLength={30}
            aria-label="Choose your username"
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
            className="w-full h-12 pl-[3.4rem] sm:pl-[7.5rem] pr-10 rounded-xl bg-surface border-2 border-line-firm text-ink placeholder-ink-3 font-medium focus:outline-none focus:border-brand transition-all"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2">
            {status === 'checking' && <Loader2 className="w-4 h-4 text-ink-3 animate-spin" />}
            {status === 'available' && <Check className="w-4 h-4 text-green-700" />}
            {status === 'taken' && <X className="w-4 h-4 text-red-700" />}
          </span>
        </div>

        <button
          type="submit"
          disabled={!ready}
          className="h-12 px-5 rounded-xl text-white font-bold text-sm flex-shrink-0 bg-brand transition-all
            enabled:hover:-translate-y-0.5 enabled:shadow-card disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Claim it
        </button>
      </form>

      {/* Fixed height so the layout does not jump as the status changes */}
      <div className="min-h-[20px] mt-2 text-left">
        {status === 'available' && (
          <p className="text-xs font-semibold text-green-700">@{username} is free. Take it.</p>
        )}
        {status === 'taken' && (
          <p className="text-xs font-semibold text-red-700">Already taken. Try another.</p>
        )}
        {status === 'invalid' && username.length > 0 && (
          <p className="text-xs text-ink-3">Min. 3 characters · letters, numbers and _ only</p>
        )}
      </div>
    </div>
  )
}

'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Check, X, Loader2, ArrowRight } from 'lucide-react'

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

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Soft glow below card */}
      <div className="relative">
      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-3/4 h-10 bg-blue-500/15 rounded-full blur-2xl pointer-events-none" />
      <div className="glass rounded-2xl p-6 relative">
        <p className="text-sm font-medium text-slate-300 mb-3 text-center">
          Check if your username is available
        </p>

        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-medium pointer-events-none">
            <span className="hidden sm:inline">rcmndly.com</span>/u/
          </span>
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
            placeholder="yourname"
            maxLength={30}
            className="w-full pl-[3.4rem] sm:pl-[7.5rem] pr-10 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/40 transition-all font-medium"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {status === 'checking' && <Loader2 className="w-4 h-4 text-slate-400 animate-spin" />}
            {status === 'available' && <Check className="w-4 h-4 text-green-400" />}
            {status === 'taken' && <X className="w-4 h-4 text-red-400" />}
          </div>
        </div>

        {/* Status message */}
        <div className="mt-2 min-h-[20px]">
          {status === 'available' && (
            <p className="text-xs text-green-400 text-center">✓ Available!</p>
          )}
          {status === 'taken' && (
            <p className="text-xs text-red-400 text-center">Already taken. Try another.</p>
          )}
          {status === 'invalid' && username.length > 0 && (
            <p className="text-xs text-slate-500 text-center">
              Min. 3 chars · only letters, numbers and _
            </p>
          )}
        </div>

        {/* CTA when available */}
        {status === 'available' && (
          <button
            onClick={handleClaim}
            className="mt-3 w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition-all text-sm shadow-lg shadow-blue-900/30"
          >
            Claim <span className="font-bold">@{username}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
      </div>
    </div>
  )
}

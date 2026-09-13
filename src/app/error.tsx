'use client'
import { useEffect } from 'react'
import Link from 'next/link'
import { RefreshCw } from 'lucide-react'
import DeadEnd, { deadEndAction, DeadEndArrow } from '@/components/states/DeadEnd'

/**
 * Route-level error boundary.
 *
 * Next 16 passes `unstable_retry`, which re-fetches and re-renders the
 * boundary's children; `reset` only clears the error state, so a server-side
 * failure would come straight back. Retry is what "Try again" has to mean
 * here, with `reset` kept as the fallback for when the prefix is dropped.
 *
 * No SiteNav on purpose: if the nav is what threw, rendering it again inside
 * the fallback would throw a second time and bounce the user to global-error.
 */
export default function Error({
  error,
  unstable_retry,
  reset,
}: {
  error: Error & { digest?: string }
  unstable_retry?: () => void
  reset?: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const retry = unstable_retry ?? reset

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <DeadEnd
        icon={RefreshCw}
        tone="var(--cat-games)"
        title="Something went wrong"
        body="It’s on us. Try again, and tell us if it keeps happening."
        footer={
          <div className="flex flex-col items-center gap-3">
            <Link href="/" className="text-xs text-ink-3 hover:text-ink-2 transition-colors">
              Back to home
            </Link>
            {/* The digest is the only handle we and the user share on one
                specific failure, so it is worth showing rather than hiding. */}
            {error.digest && (
              <p className="text-[11px] text-ink-3">
                Reference <code className="font-mono text-ink-2">{error.digest}</code>
              </p>
            )}
          </div>
        }
      >
        <button type="button" onClick={() => retry?.()} className={deadEndAction}>
          Try again <DeadEndArrow />
        </button>
      </DeadEnd>
    </div>
  )
}

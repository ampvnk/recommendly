'use client'
import './globals.css'
import { useEffect } from 'react'
import { RefreshCw } from 'lucide-react'

/**
 * Last-resort boundary: this catches errors thrown by the root layout itself,
 * which the segment-level error.tsx cannot see. It replaces the root layout,
 * so it has to bring its own <html>, <body> and stylesheet.
 *
 * Deliberately self-contained. It imports no shared component, no font and no
 * client library, because anything it depends on is something that can be the
 * reason this page is showing.
 */
export default function GlobalError({
  error,
  unstable_retry,
  reset,
}: {
  error: Error & { digest?: string }
  unstable_retry?: () => void
  reset?: () => void
}) {
  const retry = unstable_retry ?? reset

  // The root layout's boot script cannot help here: this file replaces the
  // layout, and a <script> tag inside a component never runs when React
  // renders on the client, which is the usual way this page is reached. So the
  // theme is applied after mount instead, at the cost of one light frame.
  useEffect(() => {
    try {
      const t = localStorage.getItem('rcmndly-theme') || 'system'
      const dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
    } catch {
      document.documentElement.setAttribute('data-theme', 'light')
    }
  }, [])

  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full">
        {/* Rendered as a React component, not a <head> tag: metadata exports
            are not supported in a client error boundary. */}
        <title>Something went wrong · Recommendly</title>
        <div className="min-h-screen flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md text-center">
            <span
              className="w-14 h-14 rounded-ui flex items-center justify-center mx-auto mb-5 border"
              style={{
                background: 'color-mix(in srgb, var(--cat-games) 12%, transparent)',
                borderColor: 'color-mix(in srgb, var(--cat-games) 32%, transparent)',
              }}
            >
              <RefreshCw className="w-7 h-7" style={{ color: 'var(--cat-games)' }} />
            </span>

            <h1 className="text-2xl sm:text-3xl font-black text-ink tracking-tight text-balance">
              Something went wrong
            </h1>
            <p className="text-ink-2 mt-3 leading-relaxed text-pretty">
              It’s on us, and it took the whole page with it. Try again, and tell us if it
              keeps happening.
            </p>

            <div className="mt-7 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => retry?.()}
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-ui text-white text-sm font-bold bg-brand shadow-lift transition-transform hover:-translate-y-0.5"
              >
                Try again
              </button>
              {/* A full reload, for when retrying inside a broken tree cannot help */}
              <a href="/" className="text-xs text-ink-3 hover:text-ink-2 transition-colors">
                Back to home
              </a>
              {error.digest && (
                <p className="text-[11px] text-ink-3">
                  Reference <code className="font-mono text-ink-2">{error.digest}</code>
                </p>
              )}
            </div>
          </div>
        </div>
      </body>
    </html>
  )
}

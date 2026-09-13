'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Search, UserX } from 'lucide-react'
import SiteNav from '@/components/SiteNav'
import { desktopAutoFocus } from '@/lib/utils'
import DeadEnd, { deadEndAction, DeadEndArrow } from '@/components/states/DeadEnd'

/**
 * Shown when /u/<name> has no profile behind it.
 *
 * Rendered through notFound() rather than as a normal page, so Next marks it
 * as not-found: a friendly page served as an ordinary 200 would be a soft 404,
 * which search engines treat as a quality problem. Next 16 sends the 404 on
 * non-streamed responses and 200 on streamed ones, so the status alone is not
 * the signal — noindex is injected either way.
 *
 * Route params are not passed to not-found.tsx, so the attempted name is read
 * back off the path.
 *
 * The one dead end that earns a second control. A mistyped name is the common
 * case here, and retyping it is not the same offer as signing up, so the
 * search sits above the action rather than beside it.
 */
export default function ProfileNotFound() {
  const pathname = usePathname()
  const router = useRouter()

  const attempted = decodeURIComponent(pathname.split('/u/')[1] ?? '').replace(/\/$/, '')
  const [query, setQuery] = useState(attempted)

  const clean = query.trim().toLowerCase().replace(/[^a-z0-9_]/g, '')
  const valid = clean.length >= 3

  function search(e?: React.FormEvent) {
    e?.preventDefault()
    if (!valid) return
    // Same path when the name is unchanged, so push alone would not re-run it
    if (clean === attempted) router.refresh()
    else router.push(`/u/${clean}`)
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SiteNav />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <DeadEnd
          icon={UserX}
          tone="var(--cat-movies)"
          title={
            attempted
              ? <>Nobody has taken <span className="text-brand">@{attempted}</span> yet</>
              : 'That profile doesn’t exist'
          }
          body="Either it’s a typo, or the name is still free. Try another spelling, or take the name for yourself."
          footer={
            <p className="text-xs text-ink-3">
              Free, and your friends never need an account to send you recommendations.
            </p>
          }
        >
          <form onSubmit={search} autoComplete="off" className="w-full flex flex-col gap-1.5 text-left">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-ink-3 pointer-events-none select-none">
                rcmndly.com/u/
              </span>
              <input
                // Focus on a pointer device only. On a phone this is a dead
                // end, and throwing the keyboard up over it the moment it
                // opens covers the page the person came to read.
                ref={desktopAutoFocus}
                value={query}
                onChange={e => setQuery(e.target.value)}
                // Implicit form submission does not fire here, so Enter is
                // wired up directly — it is the primary way in.
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); search() } }}
                placeholder="username"
                aria-label="Search for a username"
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                name="handle"
                autoComplete="off"
                data-1p-ignore
                data-lpignore="true"
                className="w-full h-11 pl-[7.5rem] pr-11 rounded-ui bg-surface border border-line-firm text-ink placeholder-ink-3 outline-none transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_var(--brand-wash)]"
              />
              <button
                type="submit"
                disabled={!valid}
                aria-label="Search"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-ink-2 hover:text-ink hover:bg-sunken disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-ink-3">
              {query.trim() && !valid
                ? 'At least 3 characters, lowercase letters, numbers and _ only.'
                : 'Press Enter to look again.'}
            </p>
          </form>

          <Link
            href={valid ? `/auth/register?username=${encodeURIComponent(clean)}` : '/auth/register'}
            className={`${deadEndAction} w-full`}
          >
            {valid ? <>Claim @{clean}</> : 'Create your account'} <DeadEndArrow />
          </Link>
        </DeadEnd>
      </main>
    </div>
  )
}

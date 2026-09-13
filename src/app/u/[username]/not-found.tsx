'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Search, UserPlus, ArrowRight, UserX } from 'lucide-react'
import SiteNav from '@/components/SiteNav'

/**
 * Shown when /u/<name> has no profile behind it.
 *
 * Rendered through notFound(), so the response keeps its 404 status: a
 * friendly page served as 200 would be a soft 404 and search engines treat
 * those as a quality problem.
 *
 * Route params are not passed to not-found.tsx, so the attempted name is read
 * back off the path.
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
    <div className="relative min-h-screen flex flex-col">
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[15%] -left-[10%] w-[55%] h-[55%] rounded-full blur-[150px]"
          style={{ background: 'rgba(37,99,235,0.20)' }} />
        <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[140px]"
          style={{ background: 'rgba(124,58,237,0.13)' }} />
      </div>

      <SiteNav />

      <main className="relative z-10 w-full max-w-lg mx-auto px-4 flex-1 flex flex-col justify-center py-10">
        <div className="frost-strong rounded-3xl p-6 sm:p-8 shadow-2xl shadow-black/40 text-center">

          <span className="w-14 h-14 rounded-2xl bg-white/[0.06] border-2 border-white/12 flex items-center justify-center mx-auto mb-5">
            <UserX className="w-7 h-7 text-slate-400" />
          </span>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight text-balance">
            {attempted ? <>Nobody has taken <span className="text-brand">@{attempted}</span> yet</> : 'That profile doesn’t exist'}
          </h1>
          <p className="text-slate-300 mt-3 leading-relaxed text-pretty">
            Either it’s a typo, or the name is still free. Try another spelling below,
            or take the name for yourself.
          </p>

          <form onSubmit={search} className="mt-6 flex flex-col gap-2.5">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-500 pointer-events-none select-none">
                rcmndly.com/u/
              </span>
              <input
                autoFocus
                value={query}
                onChange={e => setQuery(e.target.value)}
                // Implicit form submission does not fire here, so Enter is
                // wired up directly — it is the primary way in.
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); search() } }}
                placeholder="username"
                aria-label="Search for a username"
                spellCheck={false}
                autoCapitalize="none"
                className="w-full h-12 pl-[7.5rem] pr-11 rounded-xl bg-white/5 border-2 border-white/12 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500/50 transition-all"
              />
              <button
                type="submit"
                disabled={!valid}
                aria-label="Search"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-40 disabled:hover:bg-transparent transition-all"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 text-left">
              {query.trim() && !valid
                ? 'At least 3 characters, lowercase letters, numbers and _ only.'
                : 'Press Enter to look again.'}
            </p>
          </form>

          <div className="flex items-center gap-3 my-6">
            <span className="flex-1 h-px bg-white/10" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-slate-600">or</span>
            <span className="flex-1 h-px bg-white/10" />
          </div>

          <Link
            href={valid ? `/auth/register?username=${encodeURIComponent(clean)}` : '/auth/register'}
            className="group w-full inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl text-white font-bold bg-brand transition-all hover:-translate-y-0.5 shadow-[0_10px_30px_rgba(59,130,246,0.35)] hover:shadow-[0_14px_36px_rgba(59,130,246,0.45)]"
          >
            <UserPlus className="w-4 h-4" />
            {valid ? <>Claim @{clean}</> : 'Create your account'}
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <p className="text-xs text-slate-500 mt-4">
            Free, and your friends never need an account to send you recommendations.
          </p>
        </div>
      </main>
    </div>
  )
}

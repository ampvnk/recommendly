import Link from 'next/link'
import Logo from '@/components/ui/Logo'
import { InstagramIcon } from '@/components/ui/BrandIcons'
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '@/lib/social'

/**
 * Footer for public pages (/u, /r).
 *
 * Full-bleed: the bar spans the viewport and only the padding holds the
 * content off the edges, so it reads as the floor of the page rather than
 * another card sitting on it.
 */
export default function MiniFooter() {
  return (
    <footer className="relative z-10 border-t border-line bg-surface mt-10">
      <div className="w-full px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Logo size={28} />
          <span className="text-sm font-bold text-ink">Recommendly</span>
        </div>

        <p className="text-[11px] text-ink-3 text-center order-last sm:order-none">
          © 2026 Recommendly · Uses the TMDB API, not endorsed or certified by TMDB.
        </p>

        <div className="flex items-center gap-5">
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-2 hover:text-ink transition-colors">
            <InstagramIcon className="w-4 h-4" /> @{INSTAGRAM_HANDLE}
          </a>
          <Link href="/privacy" className="text-[13px] font-medium text-ink-2 hover:text-ink transition-colors">Privacy</Link>
          <Link href="/terms" className="text-[13px] font-medium text-ink-2 hover:text-ink transition-colors">Terms</Link>
        </div>
      </div>
    </footer>
  )
}

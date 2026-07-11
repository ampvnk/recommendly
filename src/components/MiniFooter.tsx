import Link from 'next/link'

// Compact footer for public pages (/u, /r) — legal links + TMDB attribution
export default function MiniFooter() {
  return (
    <footer className="relative z-10 border-t border-white/6 px-4 py-6 mt-10">
      <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-md flex items-center justify-center text-white text-[10px] font-black bg-brand">R</span>
          <span className="text-xs font-bold text-white">Recommendly</span>
        </div>
        <p className="text-[10px] text-slate-700 text-center">
          © 2026 Recommendly · Uses the TMDB API — not endorsed or certified by TMDB.
        </p>
        <div className="flex gap-4">
          <Link href="/privacy" className="text-[11px] text-slate-600 hover:text-slate-300 transition-colors">Privacy</Link>
          <Link href="/terms" className="text-[11px] text-slate-600 hover:text-slate-300 transition-colors">Terms</Link>
        </div>
      </div>
    </footer>
  )
}

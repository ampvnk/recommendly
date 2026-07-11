import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import BetaBadge from '@/components/ui/BetaBadge'

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen">
      {/* Background blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[15%] -left-[10%] w-[55%] h-[55%] rounded-full blur-[150px]"
          style={{ background: 'rgba(37,99,235,0.18)' }} />
        <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[140px]"
          style={{ background: 'rgba(124,58,237,0.12)' }} />
      </div>

      <header className="sticky top-0 z-20 flex justify-center pt-4 px-4">
        <nav className="frost flex items-center gap-1 px-2 py-1.5 rounded-full shadow-xl shadow-black/30">
          <Link
            href="/"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm text-slate-400 hover:text-white hover:bg-white/8 transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </Link>
          <div className="w-px h-4 bg-white/10" />
          <Link href="/" className="flex items-center gap-2 px-3 py-1.5 group">
            <span className="w-5 h-5 rounded-md flex items-center justify-center text-white text-[10px] font-black transition-transform group-hover:scale-110 group-hover:-rotate-6 bg-brand">R</span>
            <span className="text-xs font-bold tracking-tight text-white">Recommendly</span>
            <BetaBadge />
          </Link>
        </nav>
      </header>

      <main className="relative z-10 max-w-2xl mx-auto px-4 py-12">
        <article className="prose-legal">
          {children}
        </article>
      </main>

      <footer className="relative z-10 border-t border-white/6 px-4 py-6 mt-8">
        <div className="max-w-2xl mx-auto flex items-center justify-between text-xs text-slate-600">
          <span>© 2026 Recommendly</span>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-slate-300 transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-slate-300 transition-colors">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

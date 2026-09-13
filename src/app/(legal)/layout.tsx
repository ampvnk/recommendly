import Link from 'next/link'
import SiteNav from '@/components/SiteNav'

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen">
      {/* Background blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[15%] -left-[10%] w-[55%] h-[55%] rounded-full blur-[150px]"
          style={{ background: 'rgba(37,99,235,0.05)' }} />
        <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[140px]"
          style={{ background: 'rgba(124,58,237,0.05)' }} />
      </div>

      <SiteNav back />

      <main className="relative z-10 max-w-2xl mx-auto px-4 py-12">
        <article className="prose-legal">
          {children}
        </article>
      </main>

      <footer className="relative z-10 border-t border-line px-4 py-6 mt-8">
        <div className="max-w-2xl mx-auto flex items-center justify-between text-xs text-ink-3">
          <span>© 2026 Recommendly</span>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-ink-2 transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-ink-2 transition-colors">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

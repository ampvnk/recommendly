import SiteNav from '@/components/SiteNav'
import MiniFooter from '@/components/MiniFooter'

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen flex flex-col">
      <SiteNav back />

      <main className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-5 sm:px-6 py-12 sm:py-16">
        <article className="prose-legal">
          {children}
        </article>
      </main>

      <MiniFooter />
    </div>
  )
}

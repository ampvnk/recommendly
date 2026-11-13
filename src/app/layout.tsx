import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import FeedbackWidget from '@/components/FeedbackWidget'
import Toaster from '@/components/ui/Toaster'

// latin-ext because people's names are not all ASCII: Tomáš, Žofia, Łukasz.
const display = Bricolage_Grotesque({ subsets: ['latin', 'latin-ext'], variable: '--font-bricolage', axes: ['opsz'] })
const sans = Inter({ subsets: ['latin', 'latin-ext'], variable: '--font-inter' })
const mono = JetBrains_Mono({ subsets: ['latin', 'latin-ext'], variable: '--font-jetbrains', weight: ['400', '500'] })

const appUrl = process.env.NEXT_PUBLIC_APP_URL?.startsWith('https')
  ? process.env.NEXT_PUBLIC_APP_URL
  : 'https://rcmndly.com'

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: 'Recommendly · your personal recommendation inbox',
    template: '%s · Recommendly',
  },
  description:
    'One link collects every movie, series, book, game, podcast and place recommendation from your friends. No account needed on their side.',
  keywords: ['recommendations', 'movies', 'series', 'books', 'music', 'games', 'podcasts', 'places', 'watchlist', 'friends'],
  // Without max-image-preview Google falls back to a small thumbnail or none.
  // max-snippet:-1 lets it choose the snippet length instead of truncating.
  // Pages that opt out set their own `robots`, which replaces this block.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    siteName: 'Recommendly',
    title: 'Recommendly · your personal recommendation inbox',
    description:
      'One link collects every movie, series, book, game, podcast and place recommendation from your friends. No account needed on their side.',
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Recommendly · your personal recommendation inbox',
    description:
      'One link collects every recommendation from your friends.',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The inline script below stamps a `js` class onto <html> before React
    // hydrates, so the server HTML and the live DOM differ by design.
    // suppressHydrationWarning applies to this element's own attributes only —
    // real mismatches inside the tree are still reported.
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full font-sans">
        {/* Progressive enhancement flag: scroll-reveal CSS only hides content
            when JS actually runs — if a bundle ever fails, everything stays visible. */}
        {/* Theme must land before first paint or the page flashes the wrong
            one on every load, so this runs inline rather than in React. */}
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.add('js');try{var t=localStorage.getItem('rcmndly-theme')||'system';var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.setAttribute('data-theme',d?'dark':'light')}catch(e){document.documentElement.setAttribute('data-theme','light')}` }} />
        {children}
        <FeedbackWidget />
        <Toaster />
      </body>
    </html>
  )
}

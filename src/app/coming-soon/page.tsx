import type { Metadata } from 'next'
import ComingSoonScene from './ComingSoonScene'

// Pre-launch curtain. The proxy rewrites every public path here while the
// admin has "coming soon" enabled — served with 200 but kept out of search
// indexes until the real launch.
export const metadata: Metadata = {
  title: 'Recommendly — coming soon',
  description: 'One link for everything you’re told to watch, play, read, visit and hear. Launching 2026.',
  robots: { index: false, follow: false },
}

export default function ComingSoonPage() {
  return <ComingSoonScene />
}

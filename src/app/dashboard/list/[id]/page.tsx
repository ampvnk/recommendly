import { redirect } from 'next/navigation'
import type { Metadata } from 'next'

export const metadata: Metadata = { robots: { index: false, follow: false } }

// Legacy route — the dashboard now shows list detail inline (tabs + cards).
// Kept only so old bookmarks land somewhere sensible.
export default async function ListDetailPage() {
  redirect('/dashboard')
}

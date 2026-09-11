import type { Metadata } from 'next'

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  alternates: { canonical: '/auth/login' },
  title: 'Sign in',
  description: 'Sign in to your Recommendly inbox.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}

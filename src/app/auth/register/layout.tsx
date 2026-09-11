import type { Metadata } from 'next'

export const metadata: Metadata = {
  alternates: { canonical: '/auth/register' },
  title: 'Create your account',
  description: 'Claim your username and start collecting movie, series, book and music recommendations from friends.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}

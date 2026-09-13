import Link from 'next/link'
import type { Metadata } from 'next'
import { MailWarning } from 'lucide-react'
import DeadEnd, { DeadEndLink } from '@/components/states/DeadEnd'

export const metadata: Metadata = {
  title: 'Link expired',
  robots: { index: false, follow: false },
}

// Where /auth/confirm sends users when a token is missing, already used, or
// expired. Email confirmation and password links are one-time and short-lived,
// so the only useful action is asking for a fresh one.
export default function AuthErrorPage() {
  // No nav here: the auth layout already supplies one.
  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4 py-12">
      <DeadEnd
        icon={MailWarning}
        tone="var(--cat-books)"
        title="This link has expired"
        body="Confirmation links work once and time out. Ask for a fresh one and it will be in your inbox in a minute."
        footer={
          <Link href="/auth/login" className="text-xs text-ink-3 hover:text-ink-2 transition-colors">
            Go to sign in
          </Link>
        }
      >
        <DeadEndLink href="/auth/forgot-password">Send a new link</DeadEndLink>
      </DeadEnd>
    </div>
  )
}

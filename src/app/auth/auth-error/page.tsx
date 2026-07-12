import Link from 'next/link'
import type { Metadata } from 'next'
import { AlertCircle } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Link expired',
  robots: { index: false, follow: false },
}

// Where /auth/confirm sends users when a token is missing, already used, or
// expired. Email confirmation links are one-time and short-lived.
export default function AuthErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="glass rounded-2xl p-8 text-center">
          <div className="frost w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5"
            style={{ background: 'rgba(245,158,11,0.14)', borderColor: 'rgba(245,158,11,0.30)' }}>
            <AlertCircle className="w-7 h-7 text-amber-400" />
          </div>
          <h1 className="text-xl font-black text-white tracking-tight mb-2">This link didn&rsquo;t work</h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            The link may have expired or already been used — confirmation links work once
            and only for a short time.
          </p>
          <div className="flex flex-col gap-2 mt-6">
            <Link href="/auth/login"
              className="w-full py-2.5 rounded-xl text-white text-sm font-semibold bg-brand transition-all hover:-translate-y-0.5 shadow-[0_10px_30px_rgba(59,130,246,0.35)]">
              Go to sign in
            </Link>
            <Link href="/auth/forgot-password" className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
              Need a new password reset link?
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

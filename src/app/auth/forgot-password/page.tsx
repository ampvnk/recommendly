'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Mail, KeyRound } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { desktopAutoFocus } from '@/lib/utils'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/update-password`,
    })
    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      setSent(true)
    }
  }

  if (sent) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm">
          <div className="glass rounded-2xl p-8 text-center">
            <div className="frost w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5"
              style={{ background: 'rgba(37,99,235,0.14)', borderColor: 'rgba(59,130,246,0.30)' }}>
              <Mail className="w-7 h-7 text-blue-400" />
            </div>
            <h1 className="text-xl font-black text-white tracking-tight mb-2">Check your email</h1>
            <p className="text-slate-400 text-sm leading-relaxed">
              If an account exists for <span className="text-white font-semibold">{email}</span>,
              we sent a link to reset your password.
            </p>
            <p className="text-xs text-slate-600 mt-6">
              <Link href="/auth/login" className="text-blue-400 hover:text-blue-300 transition-colors">
                Back to sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="frost w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5"
            style={{ background: 'rgba(37,99,235,0.14)', borderColor: 'rgba(59,130,246,0.30)' }}>
            <KeyRound className="w-7 h-7 text-blue-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">Forgot your password?</h1>
          <p className="text-slate-400 text-sm mt-1">We&apos;ll email you a reset link.</p>
        </div>
        <div className="glass rounded-2xl p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              id="email" label="Email" type="email"
              placeholder="you@example.com"
              value={email} onChange={e => setEmail(e.target.value)}
              required ref={desktopAutoFocus}
            />
            {error && <p className="text-sm text-red-400 text-center">{error}</p>}
            <Button type="submit" loading={loading} size="lg" className="w-full mt-1">
              Send reset link
            </Button>
          </form>
        </div>
        <p className="text-center text-sm text-slate-500 mt-4">
          Remembered it?{' '}
          <Link href="/auth/login" className="text-blue-400 hover:text-blue-300">Sign in</Link>
        </p>
      </div>
    </div>
  )
}

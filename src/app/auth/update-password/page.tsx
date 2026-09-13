'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Lock, Check } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { desktopAutoFocus } from '@/lib/utils'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

// Landing page of the password-reset email link.
// Supabase signs the user in via the recovery token before this page loads.
export default function UpdatePasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [hasSession, setHasSession] = useState<boolean | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getSession().then(({ data }) => setHasSession(!!data.session))
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (password.length < 8) return setError('Password must be at least 8 characters.')
    if (password !== confirm) return setError('Passwords do not match.')
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      setDone(true)
      setTimeout(() => { router.push('/dashboard'); router.refresh() }, 1500)
    }
  }

  if (hasSession === false) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-10">
        <div className="glass rounded-2xl p-8 text-center max-w-sm">
          <p className="text-white font-semibold mb-2">This link has expired</p>
          <p className="text-slate-400 text-sm mb-6">Password reset links are single-use and expire quickly.</p>
          <Link href="/auth/forgot-password" className="text-blue-400 hover:text-blue-300 text-sm">
            Request a new one →
          </Link>
        </div>
      </div>
    )
  }

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-10">
        <div className="glass rounded-2xl p-8 text-center max-w-sm">
          <Check className="w-10 h-10 text-green-400 mx-auto mb-3" />
          <p className="text-white font-semibold">Password changed!</p>
          <p className="text-slate-400 text-sm mt-1">Taking you to your dashboard…</p>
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
            <Lock className="w-7 h-7 text-blue-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">Set a new password</h1>
        </div>
        <div className="glass rounded-2xl p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              id="password" label="New password" type="password"
              placeholder="min. 8 characters"
              value={password} onChange={e => setPassword(e.target.value)}
              required minLength={8} ref={desktopAutoFocus}
            />
            <Input
              id="confirm" label="Confirm password" type="password"
              placeholder="••••••••"
              value={confirm} onChange={e => setConfirm(e.target.value)}
              required
            />
            {error && <p className="text-sm text-red-400 text-center">{error}</p>}
            <Button type="submit" loading={loading} size="lg" className="w-full mt-1">
              Change password
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}

'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createBrowserClient } from '@supabase/ssr'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: remember } }
    )

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        const network = error.message?.toLowerCase().includes('fetch')
        setError(network ? 'Network error — check your connection and try again.' : 'Incorrect email or password.')
        setLoading(false)
        return
      }
    } catch {
      setError('Network error — check your connection and try again.')
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <span className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white text-sm font-black">R</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Welcome back</h1>
          <p className="text-slate-400 text-sm mt-1">Sign in to your account</p>
        </div>

        <div className="glass rounded-2xl p-6">
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <Input id="email" label="Email" type="email" placeholder="you@example.com"
              value={email} onChange={e => setEmail(e.target.value)} required />
            <Input id="password" label="Password" type="password" placeholder="••••••••"
              value={password} onChange={e => setPassword(e.target.value)} required />
            <div className="text-right -mt-2">
              <Link href="/auth/forgot-password" className="text-xs text-slate-500 hover:text-blue-400 transition-colors">
                Forgot password?
              </Link>
            </div>

            <label className="flex items-center gap-3 cursor-pointer group select-none">
              <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="sr-only" />
              <div className={`w-4 h-4 rounded flex items-center justify-center border transition-all flex-shrink-0 ${
                remember ? 'bg-blue-600 border-blue-600' : 'bg-white/5 border-white/20 group-hover:border-white/40'
              }`}>
                {remember && (
                  <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
              <span className="text-sm text-slate-300 group-hover:text-white transition-colors">Remember me</span>
            </label>

            {error && <p className="text-sm text-red-400 text-center">{error}</p>}
            <Button type="submit" loading={loading} size="lg" className="w-full mt-1">Sign in</Button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-500 mt-4">
          Don't have an account?{' '}
          <Link href="/auth/register" className="text-blue-400 hover:text-blue-300">Sign up</Link>
        </p>
      </div>
    </div>
  )
}

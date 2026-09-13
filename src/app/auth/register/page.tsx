'use client'
import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Info, Mail } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import CountrySelect from '@/components/ui/CountrySelect'
import { isAtLeastMinAge, maxBirthDate } from '@/lib/utils'
import { usernameHasProfanity, containsProfanity } from '@/lib/profanity'

function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const prefillUsername = searchParams.get('username') ?? ''
  const referredBy = (searchParams.get('ref') ?? '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 20)

  const [form, setForm] = useState({
    email: '',
    password: '',
    username: prefillUsername,
    display_name: '',
    country: 'US',
    birth_date: '',
  })
  const [error, setError] = useState('')
  const [emailTaken, setEmailTaken] = useState(false)
  const [loading, setLoading] = useState(false)
  const [confirmEmailSent, setConfirmEmailSent] = useState(false)
  const [agreed, setAgreed] = useState(false)

  function update(field: string) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [field]: e.target.value }))
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setEmailTaken(false)
    if (form.username.length < 3) return setError('Username must be at least 3 characters.')
    if (!/^[a-z0-9_]+$/.test(form.username)) return setError('Username: only lowercase letters, numbers and _')
    if (usernameHasProfanity(form.username)) return setError('This username isn’t allowed. Pick something else.')
    if (containsProfanity(form.display_name)) return setError('Please pick a display name without offensive language.')
    // Age gate: the whole consent model (and our Terms) require 16+.
    if (!form.birth_date) return setError('Enter your birth date. Recommendly is for ages 16 and up.')
    if (!isAtLeastMinAge(form.birth_date)) return setError('You must be at least 16 years old to use Recommendly.')
    setLoading(true)

    const supabase = createClient()

    const { data: existing } = await supabase
      .from('public_profiles').select('id').eq('username', form.username).maybeSingle()

    if (existing) {
      setError('This username is already taken.')
      setLoading(false)
      return
    }

    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        emailRedirectTo: `${window.location.origin}/onboarding`,
        data: {
          username: form.username,
          display_name: form.display_name || form.username,
          country: form.country,
          birth_date: form.birth_date,
          ...(referredBy ? { referred_by: referredBy } : {}),
        },
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else if (data.user && (data.user.identities?.length ?? 0) === 0) {
      // Anti-enumeration: Supabase returns a fake success for an already-
      // registered email, but flags it with an empty `identities` array.
      // Without this check the user waits forever for a mail that never comes.
      setEmailTaken(true)
      setLoading(false)
    } else if (data.session) {
      // Signed in right away (email confirmation disabled)
      router.push('/onboarding')
      router.refresh()
    } else {
      // Email confirmation required — no session yet
      setConfirmEmailSent(true)
      setLoading(false)
    }
  }

  if (confirmEmailSent) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm">
          <div className="glass rounded-2xl p-8 text-center">
            <div className="frost w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5"
              style={{ background: 'rgba(37,99,235,0.05)', borderColor: 'rgba(59,130,246,0.30)' }}>
              <Mail className="w-7 h-7 text-blue-700" />
            </div>
            <h1 className="text-xl font-black text-ink tracking-tight mb-2">Check your email</h1>
            <p className="text-ink-2 text-sm leading-relaxed">
              We sent a confirmation link to{' '}
              <span className="text-ink font-semibold">{form.email}</span>.
              Click it to activate your account and you&apos;ll land right in your onboarding.
            </p>
            <p className="text-xs text-ink-3 mt-6">
              Wrong email?{' '}
              <button onClick={() => setConfirmEmailSent(false)} className="text-blue-700 hover:text-blue-700 transition-colors">
                Go back
              </button>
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
          <h1 className="text-2xl font-bold text-ink">Create account</h1>
          <p className="text-ink-2 text-sm mt-1">Start collecting recommendations</p>
        </div>
        <div className="glass rounded-2xl p-5 sm:p-6">
          <form onSubmit={handleRegister} className="flex flex-col gap-4">

            <Input
              id="username"
              label="Username"
              type="text"
              placeholder="yourname"
              value={form.username}
              onChange={e => setForm(f => ({ ...f, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') }))}
              required
            />

            <Input
              id="display_name"
              label="Display name (optional)"
              type="text"
              placeholder="Your Name"
              value={form.display_name}
              onChange={update('display_name')}
            />

            <Input
              id="email"
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={update('email')}
              required
            />

            <Input
              id="password"
              label="Password"
              type="password"
              placeholder="min. 8 characters"
              value={form.password}
              onChange={update('password')}
              required
              minLength={8}
            />

            {/* Birth date — used to confirm the 16+ age requirement */}
            <div className="flex flex-col gap-1.5 min-w-0">
              <label htmlFor="birth_date" className="text-sm font-medium text-ink-2">
                Birth date
              </label>
              <input
                id="birth_date"
                type="date"
                required
                value={form.birth_date}
                onChange={update('birth_date')}
                max={maxBirthDate()}
                className="w-full min-w-0 h-11 px-4 appearance-none rounded-ui bg-surface border border-line-firm text-ink placeholder-ink-3 outline-none transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_var(--brand-wash)]"
              />
            </div>

            {/* Country selector */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="country" className="text-sm font-medium text-ink-2">
                Your country
              </label>
              <CountrySelect
                id="country"
                value={form.country}
                onChange={code => setForm(f => ({ ...f, country: code }))}
              />

              {/* Info box */}
              <div className="flex items-start gap-2 mt-1 px-3 py-2.5 rounded-xl bg-blue-500/8 border border-blue-500/15">
                <Info className="w-3.5 h-3.5 text-blue-700 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-ink-2 leading-relaxed">
                  Your country tunes search results when friends look something up to recommend
                  to you, so local titles, releases and charts surface first instead of results
                  from another market.
                </p>
              </div>
            </div>

            {error && <p className="text-sm text-red-700 text-center">{error}</p>}

            {emailTaken && (
              <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 px-4 py-3 text-center">
                <p className="text-sm text-amber-200 font-semibold">This email already has an account</p>
                <p className="text-xs text-ink-2 mt-1 leading-relaxed">
                  <Link href="/auth/login" className="text-blue-700 hover:text-blue-700 underline">Sign in</Link>
                  {' '}instead, or{' '}
                  <Link href="/auth/forgot-password" className="text-blue-700 hover:text-blue-700 underline">reset your password</Link>
                  {' '}if you&rsquo;ve forgotten it.
                </p>
              </div>
            )}

            {/* Terms consent — required */}
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                required
                checked={agreed}
                onChange={e => setAgreed(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-line-firm bg-surface accent-[var(--brand)] cursor-pointer"
              />
              <span className="text-[11px] text-ink-2 leading-relaxed">
                I confirm I am at least 16 years old and agree to the{' '}
                <Link href="/terms" target="_blank" className="text-ink-2 underline hover:text-ink transition-colors">Terms of Service</Link>
                {' '}and{' '}
                <Link href="/privacy" target="_blank" className="text-ink-2 underline hover:text-ink transition-colors">Privacy Policy</Link>.
              </span>
            </label>

            <Button type="submit" loading={loading} size="lg" disabled={!agreed} className="w-full mt-1">
              Create account
            </Button>

            <p className="text-[11px] text-ink-3 text-center leading-relaxed">
              By creating an account you agree to our{' '}
              <Link href="/terms" className="text-ink-2 hover:text-ink transition-colors underline">Terms of Service</Link>
              {' '}and{' '}
              <Link href="/privacy" className="text-ink-2 hover:text-ink transition-colors underline">Privacy Policy</Link>.
            </p>
          </form>
        </div>
        <p className="text-center text-sm text-ink-3 mt-4">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-blue-700 hover:text-blue-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  )
}

import { type EmailOtpType } from '@supabase/supabase-js'
import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// On-brand email confirmation. Auth emails link here (on rcmndly.com) instead
// of the raw Supabase URL: the template builds
//   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=...&next=...
// We exchange the one-time token for a session, then forward to `next`.
// This keeps the whole flow on our own domain — no paid Supabase custom domain.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const token_hash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const nextParam = searchParams.get('next') ?? '/dashboard'
  // Open-redirect guard: only same-origin relative paths
  const next = nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/dashboard'

  if (token_hash && type) {
    const supabase = await createClient()
    const { error } = await supabase.auth.verifyOtp({ type, token_hash })
    if (!error) {
      // Cookies set by verifyOtp ride along on this redirect response
      return NextResponse.redirect(new URL(next, origin))
    }
  }

  return NextResponse.redirect(new URL('/auth/auth-error', origin))
}

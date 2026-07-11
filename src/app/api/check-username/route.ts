import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { rateLimit, getClientIp } from '@/lib/rate-limit'
import { usernameHasProfanity } from '@/lib/profanity'

export async function GET(request: NextRequest) {
  if (!rateLimit(`username:${getClientIp(request)}`, 20, 60_000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  const username = request.nextUrl.searchParams.get('username') ?? ''

  if (username.length < 3) {
    return NextResponse.json({ available: false, reason: 'too_short' })
  }
  if (!/^[a-z0-9_]+$/.test(username)) {
    return NextResponse.json({ available: false, reason: 'invalid_chars' })
  }
  if (usernameHasProfanity(username)) {
    return NextResponse.json({ available: false, reason: 'not_allowed' })
  }

  const supabase = await createClient()
  const { data } = await supabase
    .from('public_profiles')
    .select('id')
    .eq('username', username)
    .maybeSingle()

  return NextResponse.json({ available: !data })
}

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { rateLimit, getClientIp } from '@/lib/rate-limit'

const TYPES = ['bug', 'idea', 'other'] as const

export async function POST(request: NextRequest) {
  if (!rateLimit(`feedback:${getClientIp(request)}`, 5, 60_000)) {
    return NextResponse.json({ error: 'Too many submissions — try again in a minute.' }, { status: 429 })
  }

  let body: { type?: string; message?: string; email?: string; page?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const message = (body.message ?? '').trim()
  if (!message) return NextResponse.json({ error: 'Message is required' }, { status: 400 })
  if (message.length > 2000) return NextResponse.json({ error: 'Message is too long' }, { status: 400 })

  const type = TYPES.includes(body.type as typeof TYPES[number]) ? body.type : 'other'
  const email = body.email?.trim().slice(0, 200) || null

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { error } = await supabase.from('feedback').insert({
    type,
    message,
    email,
    user_id: user?.id ?? null,
    page: body.page?.slice(0, 200) ?? null,
  })

  if (error) {
    return NextResponse.json({ error: 'Could not save your feedback' }, { status: 400 })
  }

  // Email notification — best effort, never blocks the response.
  // Configure RESEND_API_KEY + FEEDBACK_EMAIL_TO in .env.local to enable.
  const resendKey = process.env.RESEND_API_KEY
  const emailTo = process.env.FEEDBACK_EMAIL_TO
  if (resendKey && emailTo) {
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(3000),
        body: JSON.stringify({
          from: process.env.RESEND_FROM ?? 'Recommendly <onboarding@resend.dev>',
          to: [emailTo],
          subject: `Recommendly feedback · ${type}`,
          text: [
            message,
            '',
            `— type: ${type}`,
            email ? `— reply to: ${email}` : '— no email left',
            body.page ? `— page: ${body.page}` : null,
            user ? `— user: ${user.id}` : '— anonymous',
          ].filter(Boolean).join('\n'),
        }),
      })
    } catch { /* the feedback is safe in the DB either way */ }
  }

  return NextResponse.json({ ok: true })
}

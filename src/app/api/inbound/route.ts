import { NextResponse, type NextRequest } from 'next/server'
import { Resend } from 'resend'
import { createServiceClient } from '@/lib/supabase/service'

// Inbound email webhook — Resend POSTs here whenever mail arrives at
// @rcmndly.com. We verify the Svix signature, pull the full body via the
// Received Emails API (the webhook itself carries only metadata), and store
// it for the /admin inbox. Setup lives in supabase/email-templates/README
// and the inbox section of SETUP.
export async function POST(request: NextRequest) {
  const secret = process.env.RESEND_WEBHOOK_SECRET
  const apiKey = process.env.RESEND_API_KEY
  if (!secret || !apiKey) {
    // Misconfigured — 200 so Resend doesn't hammer retries; nothing to store.
    return NextResponse.json({ ok: false, reason: 'not_configured' })
  }

  const resend = new Resend(apiKey)
  const payload = await request.text()

  let event
  try {
    event = resend.webhooks.verify({
      payload,
      headers: {
        id: request.headers.get('svix-id') ?? '',
        timestamp: request.headers.get('svix-timestamp') ?? '',
        signature: request.headers.get('svix-signature') ?? '',
      },
      webhookSecret: secret,
    })
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type !== 'email.received') {
    return NextResponse.json({ ok: true, ignored: event.type })
  }

  const meta = event.data
  // Full body isn't in the webhook — fetch it (needs a read-capable API key).
  let html: string | null = null
  let text: string | null = null
  try {
    const { data } = await resend.emails.receiving.get(meta.email_id)
    if (data) { html = data.html; text = data.text }
  } catch { /* keep metadata even if the body fetch fails */ }

  const supabase = createServiceClient()
  const { error } = await supabase.from('inbound_emails').upsert({
    resend_id: meta.email_id,
    message_id: meta.message_id,
    from_address: meta.from,
    to_address: meta.to?.[0] ?? meta.received_for?.[0] ?? null,
    subject: meta.subject,
    text_body: text,
    html_body: html,
    received_at: meta.created_at,
  }, { onConflict: 'resend_id' })

  if (error) {
    // 500 → Resend retries later (it stores the email until we ack)
    return NextResponse.json({ error: 'Store failed' }, { status: 500 })
  }
  return NextResponse.json({ ok: true })
}

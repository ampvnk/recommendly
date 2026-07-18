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
    const style = FEEDBACK_STYLE[type as keyof typeof FEEDBACK_STYLE] ?? FEEDBACK_STYLE.other
    const when = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Bratislava',
    }).format(new Date())
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(3000),
        body: JSON.stringify({
          from: process.env.RESEND_FROM ?? 'Recommendly <onboarding@resend.dev>',
          to: [emailTo],
          // Hitting "Reply" in the mail client answers the submitter directly
          ...(email ? { reply_to: [email] } : {}),
          subject: `${style.emoji} ${style.label} · ${message.slice(0, 60)}${message.length > 60 ? '…' : ''}`,
          html: feedbackHtml({ style, message, email, page: body.page ?? null, userId: user?.id ?? null, when }),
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

// ── Branded notification email (matches the auth templates' navy look) ──
const FEEDBACK_STYLE = {
  bug:   { emoji: '🐛', label: 'Bug report', accent: '#f87171' },
  idea:  { emoji: '💡', label: 'Idea',       accent: '#fbbf24' },
  other: { emoji: '💬', label: 'Feedback',   accent: '#60a5fa' },
} as const

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function feedbackHtml({ style, message, email, page, userId, when }: {
  style: { emoji: string; label: string; accent: string }
  message: string; email: string | null; page: string | null; userId: string | null; when: string
}): string {
  const font = "font-family:'Outfit','Segoe UI',Arial,sans-serif;"
  const metaRow = (label: string, value: string) => `
    <tr>
      <td style="${font}font-size:11px;color:#64748b;padding:6px 12px 6px 0;white-space:nowrap;vertical-align:top;text-transform:uppercase;letter-spacing:0.08em;font-weight:700;">${label}</td>
      <td style="${font}font-size:13px;color:#cbd5e1;padding:6px 0;word-break:break-all;">${value}</td>
    </tr>`

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>${style.label}</title></head>
<body style="margin:0;padding:0;background-color:#04071a;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#04071a" style="background-color:#04071a;">
    <tr><td align="center" style="padding:36px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">

        <tr><td style="padding-bottom:16px;">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td bgcolor="#2563eb" width="32" height="32" align="center" valign="middle"
              style="border-radius:8px;background:linear-gradient(120deg,#2563eb,#7c3aed);${font}font-size:16px;font-weight:900;color:#ffffff;">R</td>
            <td style="padding-left:9px;${font}font-size:14px;font-weight:700;color:#ffffff;">Recommendly</td>
            <td style="padding-left:8px;">
              <span style="display:inline-block;padding:3px 10px;border-radius:999px;border:1px solid ${style.accent}55;background:${style.accent}1a;${font}font-size:11px;font-weight:700;color:${style.accent};">${style.emoji} ${style.label}</span>
            </td>
          </tr></table>
        </td></tr>

        <tr><td bgcolor="#0a1033" style="background-color:#0a1033;border:1px solid #1e2a5e;border-radius:16px;padding:24px;">
          <p style="margin:0;${font}font-size:15px;line-height:1.7;color:#e2e8f0;white-space:pre-wrap;">${esc(message)}</p>
          <hr style="border:none;border-top:1px solid #1e2a5e;margin:18px 0 10px;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
            ${email ? metaRow('Reply to', `<a href="mailto:${esc(email)}" style="color:#60a5fa;">${esc(email)}</a>`) : metaRow('Reply to', '<span style="color:#64748b;">no email left</span>')}
            ${page ? metaRow('Page', esc(page)) : ''}
            ${metaRow('User', userId ? esc(userId) : 'anonymous')}
            ${metaRow('Received', esc(when))}
          </table>
        </td></tr>

        <tr><td align="center" style="padding-top:16px;">
          <p style="margin:0;${font}font-size:11px;color:#475569;">
            Sent by the feedback widget · <a href="https://rcmndly.com/admin" style="color:#64748b;">open admin</a>
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`
}

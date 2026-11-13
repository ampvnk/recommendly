import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'
import { unsubscribeToken } from '@/lib/digest'
import type { Category } from '@/types'

// Daily digest of new recommendations — invoked by Vercel Cron (see
// vercel.json) around 16:00 Europe/Bratislava. Adapts to volume:
//   1 rec   → the rec itself, front and center
//   2–4     → compact list
//   5+      → summary + top five
// Every email carries a one-click unsubscribe link; the toggle also lives in
// Settings → Notifications.

// The manual's category tiles, for the square beside each row. Colour only,
// never text: an email client may not render a font, but it renders a cell.
const CATEGORY_TILE: Record<Category, string> = {
  movies: '#E0533D', series: '#E89A1E', books: '#2E9D6A', music: '#9B51E0',
  games: '#1E88C8', podcasts: '#D64A93', places: '#0E9C9C',
}

interface DigestRec {
  title: string
  category: Category
  from: string | null
  note: string | null
  list: string
}

interface DigestRow {
  user_id: string
  email: string
  display_name: string | null
  username: string
  recs: DigestRec[]
}

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET
  const resendKey = process.env.RESEND_API_KEY
  if (!secret || !resendKey) {
    return NextResponse.json({ ok: false, reason: 'not_configured' }, { status: 500 })
  }
  // Vercel Cron sends Authorization: Bearer <CRON_SECRET>
  if (request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const dryRun = request.nextUrl.searchParams.get('dry') === '1'

  const supabase = createServiceClient()
  const { data, error } = await supabase.rpc('digest_batch')
  if (error) {
    return NextResponse.json({ error: 'digest_batch failed. Is migration 020 applied?' }, { status: 500 })
  }

  const rows = (data ?? []) as DigestRow[]
  if (dryRun) {
    return NextResponse.json({
      ok: true, dry: true,
      recipients: rows.map(r => ({ email: r.email, recs: r.recs.length })),
    })
  }

  const origin = process.env.NEXT_PUBLIC_APP_URL ?? 'https://rcmndly.com'
  let sent = 0
  const failures: string[] = []

  for (const row of rows) {
    const unsubUrl = `${origin}/api/digest/unsubscribe?u=${row.user_id}&t=${unsubscribeToken(row.user_id, secret)}`
    const { subject, html, text } = renderDigest(row, origin, unsubUrl)
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify({
          from: process.env.RESEND_FROM ?? 'Recommendly <noreply@rcmndly.com>',
          to: [row.email],
          subject,
          html,
          text,
        }),
      })
      if (res.ok) sent++
      else failures.push(row.email)
    } catch {
      failures.push(row.email)
    }
  }

  return NextResponse.json({ ok: true, recipients: rows.length, sent, failed: failures.length })
}

// ── Rendering ────────────────────────────────────────────────────
function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

const FONT = "font-family:Inter,'Segoe UI',Arial,sans-serif;"
const DISPLAY = "font-family:'Bricolage Grotesque',Inter,'Segoe UI',Arial,sans-serif;"
const MONO = "font-family:'JetBrains Mono',ui-monospace,Menlo,Consolas,monospace;"

function recRowHtml(r: DigestRec): string {
  const from = r.from ? esc(r.from) : 'Someone'
  return `
    <tr>
      <td style="padding:14px 0;border-top:1px solid #DCDBD4;">
        <p style="margin:0;${FONT}font-size:16px;font-weight:600;color:#15171A;">${esc(r.title)}</p>
        ${r.note ? `<p style="margin:3px 0 0;${FONT}font-size:14px;color:#4F545C;">${esc(r.note.slice(0, 90))}${r.note.length > 90 ? '…' : ''}</p>` : ''}
        <p style="margin:3px 0 0;${MONO}font-size:12px;color:#666B73;">${esc(r.list)} · from ${from}</p>
      </td>
      <td width="22" valign="middle" style="padding:14px 0 14px 14px;border-top:1px solid #DCDBD4;">
        <div style="width:22px;height:22px;border-radius:6px;background-color:${CATEGORY_TILE[r.category] ?? '#666B73'};"></div>
      </td>
    </tr>`
}

function renderDigest(row: DigestRow, origin: string, unsubUrl: string): { subject: string; html: string; text: string } {
  const recs = row.recs
  const n = recs.length
  const name = row.display_name || row.username

  let subject: string
  let intro: string
  let shown = recs
  let moreLine = ''

  if (n === 1) {
    const r = recs[0]
    subject = `${r.from ?? 'Someone'} sent you ${r.title}`
    intro = 'One new recommendation landed in your inbox today:'
  } else if (n <= 4) {
    subject = `${n} new recommendations in your inbox`
    intro = `${n} new recommendations landed in your inbox today:`
  } else {
    subject = `${n} new recommendations are waiting`
    const byCat = new Map<string, number>()
    for (const r of recs) byCat.set(r.category, (byCat.get(r.category) ?? 0) + 1)
    const summary = [...byCat.entries()]
      .map(([c, count]) => `${count} ${c}`)
      .join(' · ')
    intro = `${n} new recommendations today: ${summary}. The latest five:`
    shown = recs.slice(0, 5)
    moreLine = `<p style="margin:12px 0 0;${FONT}font-size:12px;color:#4F545C;">…and ${n - 5} more waiting in your inbox.</p>`
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background-color:#F1F0EB;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#F1F0EB" style="background-color:#F1F0EB;">
    <tr><td align="center" style="padding:36px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">

        <tr><td style="padding-bottom:16px;">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td width="32" height="32" valign="middle"><img src="${origin}/apple-icon" width="32" height="32" alt="" style="display:block;border-radius:8px;"></td>
            <td style="padding-left:9px;${DISPLAY}font-size:22px;font-weight:700;letter-spacing:-0.04em;color:#15171A;">recommendly</td>
          </tr></table>
        </td></tr>

        <tr><td bgcolor="#FAFAF7" style="background-color:#FAFAF7;border:1px solid #DCDBD4;border-radius:14px;padding:24px;">
          <p style="margin:0 0 4px;${FONT}font-size:13px;color:#4F545C;">Hey ${esc(name)},</p>
          <p style="margin:0 0 14px;${FONT}font-size:18px;font-weight:600;color:#15171A;">${intro}</p>
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
            ${shown.map(recRowHtml).join('')}
          </table>
          ${moreLine}
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin:20px auto 0;"><tr>
            <td bgcolor="#2944D6" style="border-radius:12px;background-color:#2944D6;">
              <a href="${origin}/dashboard" target="_blank"
                style="display:inline-block;padding:14px 22px;${FONT}font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:12px;">
                Open my inbox
              </a>
            </td>
          </tr></table>
        </td></tr>

        <tr><td align="center" style="padding-top:16px;">
          <p style="margin:0;${FONT}font-size:11px;line-height:1.7;color:#4F545C;">
            You get this daily around 16:00 when something new arrives.<br>
            <a href="${unsubUrl}" style="color:#4F545C;">Turn off these emails</a> ·
            <a href="${origin}/dashboard/settings" style="color:#4F545C;">Notification settings</a>
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`

  const text = [
    `Hey ${name},`,
    intro.replace(/<[^>]+>/g, ''),
    '',
    ...shown.map(r => `- ${r.title} (${r.category})${r.from ? ` (from ${r.from})` : ''}${r.note ? `: "${r.note}"` : ''}`),
    n > 5 ? `…and ${n - 5} more.` : '',
    '',
    `Open your inbox: ${origin}/dashboard`,
    `Turn off these emails: ${unsubUrl}`,
  ].filter(Boolean).join('\n')

  return { subject, html, text }
}

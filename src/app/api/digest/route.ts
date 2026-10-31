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

const CATEGORY_EMOJI: Record<Category, string> = {
  movies: '🎬', series: '📺', books: '📚', music: '🎵',
  games: '🎮', podcasts: '🎙️', places: '📍',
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

const FONT = "font-family:'Outfit','Segoe UI',Arial,sans-serif;"

function recRowHtml(r: DigestRec): string {
  const from = r.from ? esc(r.from) : 'Someone'
  return `
    <tr><td style="padding:10px 0;border-bottom:1px solid #E6E4DF;">
      <p style="margin:0;${FONT}font-size:15px;font-weight:700;color:#1A1916;">${CATEGORY_EMOJI[r.category] ?? '✨'} ${esc(r.title)}</p>
      <p style="margin:3px 0 0;${FONT}font-size:12px;color:#57544D;">
        from <strong style="color:#1A1916;">${from}</strong> · ${esc(r.list)}${r.note ? ` · &ldquo;${esc(r.note.slice(0, 90))}${r.note.length > 90 ? '…' : ''}&rdquo;` : ''}
      </p>
    </td></tr>`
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
    subject = `${CATEGORY_EMOJI[r.category] ?? '🎁'} ${r.from ?? 'Someone'} sent you: ${r.title}`
    intro = 'One new recommendation landed in your inbox today:'
  } else if (n <= 4) {
    subject = `✨ ${n} new recommendations for you`
    intro = `${n} new recommendations landed in your inbox today:`
  } else {
    subject = `🔥 ${n} new recommendations are waiting`
    const byCat = new Map<string, number>()
    for (const r of recs) byCat.set(r.category, (byCat.get(r.category) ?? 0) + 1)
    const summary = [...byCat.entries()]
      .map(([c, count]) => `${count}× ${CATEGORY_EMOJI[c as Category] ?? ''} ${c}`)
      .join(' · ')
    intro = `Busy day, ${n} new recommendations (${summary}). The latest five:`
    shown = recs.slice(0, 5)
    moreLine = `<p style="margin:12px 0 0;${FONT}font-size:12px;color:#57544D;">…and ${n - 5} more waiting in your inbox.</p>`
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background-color:#FBFAF8;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#FBFAF8" style="background-color:#FBFAF8;">
    <tr><td align="center" style="padding:36px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">

        <tr><td style="padding-bottom:16px;">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td bgcolor="#4F46E5" width="32" height="32" align="center" valign="middle"
              style="border-radius:7px;background:linear-gradient(120deg,#4F46E5,#7C3AED);${FONT}font-size:20px;font-weight:900;color:#ffffff;">R</td>
            <td style="padding-left:9px;${FONT}font-size:15px;font-weight:800;color:#1A1916;">Recommendly</td>
          </tr></table>
        </td></tr>

        <tr><td bgcolor="#FFFFFF" style="background-color:#FFFFFF;border:1px solid #E6E4DF;border-radius:20px;padding:24px;">
          <p style="margin:0 0 4px;${FONT}font-size:13px;color:#57544D;">Hey ${esc(name)},</p>
          <p style="margin:0 0 14px;${FONT}font-size:16px;font-weight:800;color:#1A1916;">${intro}</p>
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
            ${shown.map(recRowHtml).join('')}
          </table>
          ${moreLine}
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin:20px auto 0;"><tr>
            <td bgcolor="#4F46E5" style="border-radius:14px;background:linear-gradient(120deg,#4F46E5,#7C3AED);">
              <a href="${origin}/dashboard" target="_blank"
                style="display:inline-block;padding:12px 28px;${FONT}font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:14px;">
                Open my inbox
              </a>
            </td>
          </tr></table>
        </td></tr>

        <tr><td align="center" style="padding-top:16px;">
          <p style="margin:0;${FONT}font-size:11px;line-height:1.7;color:#57544D;">
            You get this daily around 16:00 when something new arrives.<br>
            <a href="${unsubUrl}" style="color:#57544D;">Turn off these emails</a> ·
            <a href="${origin}/dashboard/settings" style="color:#57544D;">Notification settings</a>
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

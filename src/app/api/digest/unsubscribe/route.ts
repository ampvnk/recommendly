import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'
import { unsubscribeToken } from '@/lib/digest'

// One-click digest opt-out from the email footer. The HMAC token proves the
// link came from an email we sent — no session needed (mail clients open
// links logged out). Re-enable lives in Settings → Notifications.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET
  const userId = request.nextUrl.searchParams.get('u') ?? ''
  const token = request.nextUrl.searchParams.get('t') ?? ''

  const valid = !!secret && /^[0-9a-f-]{36}$/.test(userId) && token === unsubscribeToken(userId, secret)
  if (!valid) {
    return new NextResponse(page('This link is invalid or expired.', false), {
      status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8' },
    })
  }

  const supabase = createServiceClient()
  const { error } = await supabase.from('profiles').update({ email_digest: false }).eq('id', userId)
  if (error) {
    return new NextResponse(page('Something went wrong. Try again from a newer email.', false), {
      status: 500, headers: { 'Content-Type': 'text/html; charset=utf-8' },
    })
  }

  return new NextResponse(
    page('Daily digest turned off. You can re-enable it anytime in Settings → Notifications.', true),
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  )
}

function page(message: string, ok: boolean): string {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Recommendly</title></head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#FBFAF8;font-family:'Outfit','Segoe UI',Arial,sans-serif;">
  <div style="text-align:center;max-width:360px;padding:24px;">
    <div style="width:44px;height:44px;border-radius:9.6px;background:linear-gradient(120deg,#4F46E5,#7C3AED);color:#fff;font-weight:900;font-size:27.5px;line-height:44px;margin:0 auto 16px;">R</div>
    <p style="color:${ok ? '#1E8E52' : '#C93F36'};font-size:15px;font-weight:700;margin:0 0 6px;">${ok ? 'Done' : 'Oops'}</p>
    <p style="color:#57544D;font-size:14px;line-height:1.6;margin:0 0 20px;">${message}</p>
    <a href="/" style="color:#4338CA;font-size:13px;text-decoration:none;font-weight:600;">← Back to Recommendly</a>
  </div>
</body></html>`
}

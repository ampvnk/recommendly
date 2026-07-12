# Admin Inbox — receiving email at @rcmndly.com

Mail sent to `@rcmndly.com` is received by Resend, POSTed to our webhook,
stored in Supabase, and read/replied to in **/admin → Inbox**. No third-party
mailbox needed. This is founder-facing (admin only), not a webmail for users.

## One-time setup

### 1. Database
Run `supabase/migrations/016_inbox.sql` in the Supabase SQL editor
(creates `inbound_emails`, admin-only RLS).

### 2. Environment variables (`.env.local` **and** Vercel)
| Var | Where to get it | Notes |
|-----|-----------------|-------|
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → `service_role` secret | Lets the webhook insert past RLS. **Server-only, never expose.** |
| `RESEND_WEBHOOK_SECRET` | Resend → Webhooks → your endpoint → Signing Secret (`whsec_…`) | Verifies each webhook is really from Resend. |
| `RESEND_API_KEY` | Resend → API Keys | **Must have read/full access** — the send-only key can't fetch the email body. Create a "Full access" key. |

### 3. Resend — enable receiving
Resend → **Domains → rcmndly.com** → enable **Receiving**, then add the extra
**MX record** it shows into **Vercel DNS**.

> ⚠️ **MX conflict:** a domain can only point its root MX at one receiver.
> If you also set up ImprovMX/Zoho on the root, they'll fight. Since you chose
> the in-app inbox, let **Resend** own the root MX — all `@rcmndly.com` mail
> then flows to /admin. (Want a normal mailbox for *some* address too? Put
> Resend receiving on a subdomain like `inbox.rcmndly.com` instead.)

### 4. Resend — webhook
Resend → **Webhooks → Add Webhook**:
- Endpoint: `https://rcmndly.com/api/inbound`
- Event: **`email.received`**
- Copy the **Signing Secret** → that's `RESEND_WEBHOOK_SECRET` above.

### 5. Deploy
`git push` so `/api/inbound` and the admin Inbox tab are live.

## How it behaves
- New mail shows in **/admin → Inbox** with an unread badge on the tab.
- Click to read (marked read automatically). HTML emails render in a
  **sandboxed iframe** — no script from any email can run in your session.
- **Reply** sends via Resend from the address it was received at
  (e.g. `adam@rcmndly.com`), threaded with `In-Reply-To`.
- Archive / delete per email.

## Verify end-to-end
After setup, email `adam@rcmndly.com` from your phone → within a few seconds it
should appear in /admin → Inbox. If not, check Resend → Webhooks → your endpoint
for delivery attempts and their response codes.

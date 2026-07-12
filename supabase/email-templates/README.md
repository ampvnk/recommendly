# Email templates — Supabase Auth

Branded transactional emails for everything sent from `noreply@rcmndly.com`.
Dark navy design matching the app: gradient "R" logo, frost card, brand CTA.

## On-brand confirmation links (rcmndly.com, not supabase.co)

These templates link to **`{{ .SiteURL }}/auth/confirm?token_hash=…`** — a route
in the app ([src/app/auth/confirm/route.ts](../../src/app/auth/confirm/route.ts))
that verifies the one-time token and forwards the user on. So every link in
every email is on **rcmndly.com**, not the raw Supabase URL. No paid Supabase
custom-domain add-on needed.

**Required for this to work:**
1. Supabase → **Authentication → URL Configuration → Site URL** = `https://rcmndly.com`
   (this is what `{{ .SiteURL }}` expands to).
2. Same page → **Redirect URLs** → add `https://rcmndly.com/**`.
3. Deploy the app so `/auth/confirm` and `/auth/auth-error` exist in production.

Each template already targets the right OTP type and landing page:

| Template        | type           | lands on               |
|-----------------|----------------|------------------------|
| Confirm signup  | `signup`       | `/onboarding`          |
| Reset password  | `recovery`     | `/auth/update-password`|
| Change email    | `email_change` | `/dashboard/settings`  |
| Magic link      | `magiclink`    | `/dashboard`           |
| Invite          | `invite`       | `/onboarding`          |

## How to install

Supabase dashboard → **Authentication → Email Templates** → pick the template,
paste the **Subject** below and the full contents of the matching HTML file
into the body field, save. Repeat for each.

| Supabase template      | File                    | Subject                                    |
|------------------------|-------------------------|--------------------------------------------|
| Confirm signup         | `confirm-signup.html`   | `Confirm your email — Recommendly`          |
| Reset password         | `reset-password.html`   | `Reset your password — Recommendly`         |
| Change email address   | `change-email.html`     | `Confirm your new email — Recommendly`      |
| Magic link             | `magic-link.html`       | `Your sign-in link — Recommendly`           |
| Invite user            | `invite.html`           | `You're invited to Recommendly`             |
| Reauthentication       | `reauthentication.html` | `Your verification code — Recommendly`      |

Currently in active use: **Confirm signup**, **Reset password**, **Change email**
(the app is password-based). Magic link / Invite / Reauthentication are included
so every possible Auth email is branded if those flows are ever enabled.

## Design notes

- Table layout + inline styles — renders in Gmail, Outlook, Apple Mail.
- Brand gradient CTA has a solid `#2563eb` `bgcolor` fallback (Outlook
  ignores CSS gradients).
- `color-scheme: dark` meta stops clients from inverting the navy background.
- Every CTA has a plain-text link fallback underneath.
- Footer says the mailbox is unmonitored and points to in-app feedback.

Regenerate/tweak: the generator script lives in the session scratchpad;
the files are also perfectly editable by hand — each is self-contained.

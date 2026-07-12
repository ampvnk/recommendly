# Email templates — Supabase Auth

Branded transactional emails for everything sent from `noreply@rcmndly.com`.
Dark navy design matching the app: gradient "R" logo, frost card, brand CTA.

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

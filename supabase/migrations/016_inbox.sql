-- Inbound email inbox — emails received at @rcmndly.com (via Resend inbound
-- webhook) land here and are read/replied to in the /admin panel.

create table if not exists public.inbound_emails (
  id uuid primary key default gen_random_uuid(),
  resend_id text unique,                 -- Resend email_id (dedupe + fetch)
  message_id text,                       -- RFC Message-ID, for reply threading
  from_address text not null,
  to_address text,                       -- which @rcmndly.com address received it
  subject text,
  text_body text,
  html_body text,
  received_at timestamptz not null default now(),
  is_read boolean not null default false,
  is_archived boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists inbound_emails_received_idx
  on public.inbound_emails (received_at desc);

alter table public.inbound_emails enable row level security;

-- Reads and status updates are admin-only. Inserts happen from the webhook
-- using the service-role key (bypasses RLS), so there is deliberately no
-- insert policy — a compromised client can never forge inbound mail.
create policy "Admins can read inbound emails"
  on public.inbound_emails for select
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

create policy "Admins can update inbound emails"
  on public.inbound_emails for update
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

create policy "Admins can delete inbound emails"
  on public.inbound_emails for delete
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

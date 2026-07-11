-- Admin access + app settings (maintenance mode etc.)

-- Who is an admin. NO insert/update/delete policies on purpose:
-- rows can only be added from the Supabase SQL editor (service role),
-- so a compromised client can never promote itself.
create table public.admin_users (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create policy "Users can check their own admin status"
  on public.admin_users for select using (auth.uid() = user_id);

-- Key/value app settings. Readable by everyone (the middleware reads the
-- maintenance flag anonymously); writable only by admins.
create table public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.app_settings enable row level security;

create policy "Settings are readable by everyone"
  on public.app_settings for select using (true);

create policy "Admins can insert settings"
  on public.app_settings for insert
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

create policy "Admins can update settings"
  on public.app_settings for update
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

-- Make yourself admin (run once, with your account's email):
-- insert into public.admin_users (user_id)
--   select id from auth.users where email = 'YOUR_EMAIL';

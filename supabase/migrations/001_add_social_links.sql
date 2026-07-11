-- Run this if you already executed schema.sql and need to add social_links + country
alter table public.profiles add column if not exists social_links jsonb default '{}';
alter table public.profiles add column if not exists country text default 'US';

-- ── Avatars Storage bucket ─────────────────────────────────────────
-- 1. Create public bucket
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do update set public = true;

-- 2. Drop old policies if they exist
drop policy if exists "Public avatar read"      on storage.objects;
drop policy if exists "User avatar upload"      on storage.objects;
drop policy if exists "User avatar update"      on storage.objects;
drop policy if exists "User avatar delete"      on storage.objects;

-- 3. Anyone can view avatars (bucket is public)
create policy "Public avatar read"
  on storage.objects for select
  using (bucket_id = 'avatars');

-- 4. Authenticated users can upload into their own folder  ({user_id}/avatar.ext)
create policy "User avatar upload"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- 5. Users can update/replace their own avatar
create policy "User avatar update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- 6. Users can delete their own avatar
create policy "User avatar delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ════════════════════════════════════════════════════════════════
-- Security hardening (audit follow-up).
-- The anon key ships in the client bundle, so anyone can call PostgREST
-- directly. Every guard below lives at the DB — the real trust boundary —
-- because API-route checks are advisory and bypassable.
-- ════════════════════════════════════════════════════════════════

-- ── M2: feedback can no longer be attributed to a forged user_id ──
drop policy if exists "Anyone can submit feedback" on public.feedback;
create policy "Anyone can submit feedback"
  on public.feedback for insert
  with check (
    char_length(message) between 1 and 2000
    and (email is null or char_length(email) <= 200)
    and (user_id is null or user_id = auth.uid())
  );

-- ── H3: cap the size of anon-writable recommendation fields ──
-- (NOT VALID: enforced on new/updated rows without failing on legacy data)
alter table public.recommendations
  add constraint rec_title_len check (char_length(item_title) <= 300) not valid;
alter table public.recommendations
  add constraint rec_name_len check (recommender_name is null or char_length(recommender_name) <= 80) not valid;
alter table public.recommendations
  add constraint rec_note_len check (recommender_note is null or char_length(recommender_note) <= 500) not valid;
alter table public.recommendations
  add constraint rec_usernote_len check (user_note is null or char_length(user_note) <= 2000) not valid;
alter table public.recommendations
  add constraint rec_metadata_size check (item_metadata is null or pg_column_size(item_metadata) <= 8000) not valid;

-- ── user_note leak: public reads go through a column-limited view ──
-- Previously anon could read ALL columns (incl. the owner's private user_note)
-- of any recs_public list via direct REST. Drop that broad policy and expose
-- only safe columns through a security-barrier view.
drop policy if exists "Anyone can view recommendations of lists with public recs" on public.recommendations;

create or replace view public.public_recommendations
with (security_barrier = true) as
  select r.id, r.list_id, r.item_title, r.item_metadata, r.rating, r.status, r.recommender_name
  from public.recommendations r
  where exists (
    select 1 from public.recommendation_lists l
    where l.id = r.list_id and l.recs_public = true and l.is_public = true
  );

grant select on public.public_recommendations to anon, authenticated;

-- ── L1: enforce the username format the UI already assumes ──
alter table public.profiles
  add constraint username_format check (username ~ '^[a-z0-9_]{3,30}$') not valid;

-- ── L2: pin search_path on the signup trigger (SECURITY DEFINER) ──
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base_name text;
  final_name text;
  n int := 1;
begin
  -- Normalize to the allowed charset so the username_format CHECK always holds,
  -- even for direct signUp calls that bypass client-side validation.
  base_name := lower(regexp_replace(
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    '[^a-zA-Z0-9_]', '', 'g'));
  if char_length(base_name) < 3 then
    base_name := 'user' || substr(new.id::text, 1, 6);
  end if;
  base_name := substr(base_name, 1, 20); -- leave room for a uniqueness suffix
  final_name := base_name;
  loop
    begin
      insert into public.profiles (id, username, display_name, country, birth_date, gender)
      values (
        new.id,
        final_name,
        coalesce(new.raw_user_meta_data->>'display_name', base_name),
        coalesce(new.raw_user_meta_data->>'country', 'US'),
        nullif(new.raw_user_meta_data->>'birth_date', '')::date,
        nullif(new.raw_user_meta_data->>'gender', '')
      );
      return new;
    exception when unique_violation then
      n := n + 1;
      final_name := base_name || '_' || n;
      if n > 20 then
        final_name := base_name || '_' || substr(new.id::text, 1, 6);
      end if;
    end;
  end loop;
end;
$$;

-- ── L3: users may only record real badge ids (no cosmetic forgery) ──
-- Keep this list in sync with BADGES in src/lib/badges.ts when badges change.
alter table public.user_badges
  add constraint badge_id_valid check (badge_id in (
    'first-rec','recs-10','recs-25','recs-50','recs-100','recs-250','recs-500',
    'movies-25','series-25','books-25','music-25','games-25','podcasts-25','places-25',
    'first-list','lists-6','all-categories','deep-list-50','ratings-10','ratings-50',
    'five-hearts-10','seen-25','seen-100','inbox-zero','notes-10',
    'friends-5','friends-15','friends-30','notes-received-25','echo-3','echo-5',
    'profile-complete','connected','taste-full','marathon-day','night-owl','member-1y','founding'
  )) not valid;

-- ── M4: avatars bucket accepts only small real images ──
-- Blocks direct-REST uploads of .html/.svg for phishing/arbitrary hosting.
drop policy if exists "User avatar upload" on storage.objects;
create policy "User avatar upload"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
    and (metadata->>'mimetype') in ('image/jpeg', 'image/png', 'image/webp', 'image/gif')
    and coalesce((metadata->>'size')::bigint, 0) <= 2097152
  );

-- Let people show their library on their public profile.
--
-- Opt-in, and deliberately not opt-out like profile_indexable was. A list of
-- things friends sent you says what they think you would like; a library says
-- what you actually watched, read and played, and how you scored it. Nobody
-- signed up to publish that, so it stays off until it is switched on.

alter table public.profiles
  add column if not exists library_public boolean not null default false;

-- The flag has to be readable without a session: the profile page decides
-- whether to fetch the library at all, and it renders for anonymous visitors.
-- `create or replace view` can only append columns, which is what this does.
create or replace view public.public_profiles as
  select id, username, display_name, bio, avatar_url, social_links, country,
         favorites, created_at, profile_indexable, library_public
  from public.profiles;

grant select on public.public_profiles to anon, authenticated;

-- Column-limited, the same shape as public_recommendations. source_rec_id is
-- left out: which recommendation an entry came from is the owner's business,
-- and publishing it would tie a public score back to the person who sent it.
drop view if exists public.public_library;

create view public.public_library
with (security_barrier = true) as
  select l.id, l.user_id, l.category, l.item_title, l.item_metadata, l.rating, l.created_at
  from public.library_items l
  where exists (
    select 1 from public.profiles p
    where p.id = l.user_id and p.library_public = true
  );

grant select on public.public_library to anon, authenticated;

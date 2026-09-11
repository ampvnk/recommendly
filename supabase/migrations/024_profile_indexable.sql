-- ════════════════════════════════════════════════════════════════
-- Let people keep their profile out of search engines.
--
-- The privacy policy promised the profile is "visible to anyone with the
-- link". Listing it in a sitemap submitted to Google is a different thing:
-- it makes the person findable by name without anyone ever having the link.
-- That is a separate processing purpose, so it needs to be something the
-- user can decline.
--
-- Default true: a shareable public profile is the point of the product, and
-- existing users signed up on that basis. The switch is opt-out, not opt-in.
--
-- Run in the Supabase SQL editor.
-- ════════════════════════════════════════════════════════════════

alter table public.profiles
  add column if not exists profile_indexable boolean not null default true;

-- The flag has to be readable anonymously: the profile page itself decides
-- whether to emit <meta name="robots" content="noindex"> and the sitemap
-- filters on it, and both run without a session.
create or replace view public.public_profiles as
  select id, username, display_name, bio, avatar_url, social_links, country,
         favorites, created_at, profile_indexable
  from public.profiles;

grant select on public.public_profiles to anon, authenticated;

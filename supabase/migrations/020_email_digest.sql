-- Daily email digest of new recommendations (sent ~16:00 by a Vercel cron
-- hitting /api/digest). Opt-out lives on the profile and in every email.

alter table public.profiles
  add column if not exists email_digest boolean not null default true;

-- One row per user who should get today's digest: opted in, confirmed email,
-- and at least one recommendation received in the last 24 hours.
-- SECURITY DEFINER because it joins auth.users (email) — callable only by the
-- service role (the cron route), never by clients.
create or replace function public.digest_batch()
returns table (user_id uuid, email text, display_name text, username text, recs jsonb)
language sql
security definer
set search_path = ''
stable
as $$
  select
    p.id,
    u.email::text,
    p.display_name,
    p.username,
    jsonb_agg(
      jsonb_build_object(
        'title', r.item_title,
        'category', l.category,
        'from', r.recommender_name,
        'note', r.recommender_note,
        'list', l.title
      ) order by r.created_at desc
    ) as recs
  from public.profiles p
  join auth.users u on u.id = p.id
  join public.recommendation_lists l on l.user_id = p.id
  join public.recommendations r on r.list_id = l.id
  where p.email_digest
    and u.email_confirmed_at is not null
    and r.created_at >= now() - interval '24 hours'
  group by p.id, u.email, p.display_name, p.username;
$$;

revoke execute on function public.digest_batch() from anon, authenticated;
grant execute on function public.digest_batch() to service_role;

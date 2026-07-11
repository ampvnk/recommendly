-- Aggregated stats for the admin panel.
-- SECURITY DEFINER bypasses RLS (counts span all users), so the function
-- guards itself: only members of admin_users may call it.

create or replace function public.admin_stats()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if not exists (select 1 from admin_users where user_id = auth.uid()) then
    raise exception 'not authorized';
  end if;

  select jsonb_build_object(
    'users',      (select count(*) from profiles),
    'users_7d',   (select count(*) from profiles where created_at > now() - interval '7 days'),
    'recs',       (select count(*) from recommendations),
    'recs_7d',    (select count(*) from recommendations where created_at > now() - interval '7 days'),
    'lists',      (select count(*) from recommendation_lists),
    'library',    (select count(*) from library_items),
    'feedback',   (select count(*) from feedback),
    'by_category', (
      select coalesce(jsonb_object_agg(category, cnt), '{}'::jsonb) from (
        select l.category, count(r.id) as cnt
        from recommendations r
        join recommendation_lists l on l.id = r.list_id
        group by l.category
      ) t
    )
  ) into result;

  return result;
end;
$$;

revoke execute on function public.admin_stats() from anon;

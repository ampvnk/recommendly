-- Admin user management (Terms §3/§5 enforcement): list/search users,
-- force-rename offensive usernames, delete accounts. Every function
-- re-verifies admin status server-side and refuses to touch other admins.

create or replace function public.admin_list_users(search text default null, lim int default 50)
returns table (
  id uuid, username text, display_name text, email text,
  created_at timestamptz, list_count bigint, rec_count bigint
)
language sql
security definer
set search_path = ''
stable
as $$
  select
    p.id, p.username, p.display_name, u.email::text, p.created_at,
    (select count(*) from public.recommendation_lists l where l.user_id = p.id),
    (select count(*) from public.recommendations r
       join public.recommendation_lists l2 on l2.id = r.list_id
     where l2.user_id = p.id)
  from public.profiles p
  join auth.users u on u.id = p.id
  where exists (select 1 from public.admin_users a where a.user_id = auth.uid())
    and (
      search is null or search = ''
      or p.username ilike '%' || search || '%'
      or p.display_name ilike '%' || search || '%'
      or u.email ilike '%' || search || '%'
    )
  order by p.created_at desc
  limit least(coalesce(lim, 50), 200);
$$;

create or replace function public.admin_rename_user(target uuid, new_username text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.admin_users a where a.user_id = auth.uid()) then
    raise exception 'Unauthorized';
  end if;
  if exists (select 1 from public.admin_users a where a.user_id = target) then
    raise exception 'Cannot modify an admin account';
  end if;
  if new_username !~ '^[a-z0-9_]{3,30}$' then
    raise exception 'Invalid username format';
  end if;
  update public.profiles set username = new_username, display_name = new_username
  where id = target;
end;
$$;

create or replace function public.admin_delete_user(target uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.admin_users a where a.user_id = auth.uid()) then
    raise exception 'Unauthorized';
  end if;
  if exists (select 1 from public.admin_users a where a.user_id = target) then
    raise exception 'Cannot delete an admin account';
  end if;
  -- cascades: profiles → lists → recommendations, library, badges
  delete from auth.users where id = target;
end;
$$;

revoke execute on function public.admin_list_users(text, int) from anon;
revoke execute on function public.admin_rename_user(uuid, text) from anon;
revoke execute on function public.admin_delete_user(uuid) from anon;
grant execute on function public.admin_list_users(text, int) to authenticated;
grant execute on function public.admin_rename_user(uuid, text) to authenticated;
grant execute on function public.admin_delete_user(uuid) to authenticated;

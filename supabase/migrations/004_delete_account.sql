-- Run this in Supabase SQL Editor — lets a signed-in user delete their own account.
-- Deleting auth.users cascades to profiles → recommendation_lists → recommendations.

create or replace function public.delete_user()
returns void as $$
begin
  delete from auth.users where id = auth.uid();
end;
$$ language plpgsql security definer set search_path = '';

revoke execute on function public.delete_user() from anon;
grant execute on function public.delete_user() to authenticated;

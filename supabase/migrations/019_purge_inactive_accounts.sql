-- Automatic deletion of inactive accounts (Terms §8, Privacy §7):
-- no sign-in for 2 years → the account and all its data are removed.
-- Deleting auth.users cascades through profiles → lists → recommendations →
-- library_items → user_badges (all FKs are ON DELETE CASCADE).
--
-- Runs daily at 03:10 UTC via pg_cron (bundled with Supabase).

create extension if not exists pg_cron;

create or replace function public.purge_inactive_accounts()
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  purged int;
begin
  delete from auth.users u
  -- last_sign_in_at is null until the first login — fall back to created_at,
  -- so never-used accounts age out on the same clock
  where greatest(coalesce(u.last_sign_in_at, u.created_at), u.created_at)
          < now() - interval '2 years'
    -- safety net: never auto-delete an admin account
    and not exists (select 1 from public.admin_users a where a.user_id = u.id);
  get diagnostics purged = row_count;
  return purged;
end;
$$;

-- Only the scheduler (postgres role) should run this — not clients.
revoke execute on function public.purge_inactive_accounts() from anon, authenticated;

-- (Re)schedule idempotently — safe to run this migration multiple times.
do $$
begin
  perform cron.unschedule('purge-inactive-accounts');
exception when others then
  null; -- job didn't exist yet
end;
$$;

select cron.schedule(
  'purge-inactive-accounts',
  '10 3 * * *',
  $$select public.purge_inactive_accounts()$$
);

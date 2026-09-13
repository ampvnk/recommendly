-- Admins have no shelf limit.
--
-- The limit lives in two places and both have to agree: my_shelf_limit(), which
-- the dashboard reads, and enforce_shelf_limit(), the insert trigger that is
-- the actual guard. Changing only the first would leave an admin looking at an
-- unlimited counter and still being refused by the database.
--
-- admin_users can only be written from the SQL editor with the service role
-- (see migration 010), so this cannot be granted by a compromised client.

-- 1. Shared predicate, so the two call sites cannot drift apart.
--    It takes an arbitrary uid, so it must not be callable from the client:
--    anyone could otherwise ask it who the admins are. The revoke below closes
--    that. The two functions here still reach it, because a security-definer
--    function runs as its owner.
create or replace function public.has_unlimited_shelves(uid uuid)
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (select 1 from public.admin_users a where a.user_id = uid);
$$;

-- 2. The allowance the dashboard reads. The return type gains a column, and
--    Postgres will not replace a function whose result type changed, so it is
--    dropped first. A client running against the old shape simply reads
--    `unlimited` as undefined and behaves exactly as it does today.
drop function if exists public.my_shelf_limit();

create function public.my_shelf_limit()
returns table (allowed int, referrals int, unlimited boolean)
language sql
security definer
set search_path = ''
stable
as $$
  select
    2 + 2 * public.confirmed_referral_count(auth.uid()) as allowed,
    public.confirmed_referral_count(auth.uid())         as referrals,
    public.has_unlimited_shelves(auth.uid())            as unlimited;
$$;

-- 017 relied on Postgres' default EXECUTE-to-PUBLIC, which a DROP resets to
-- whatever the database's defaults are today. Spell it out instead.
grant execute on function public.my_shelf_limit() to authenticated;

-- 3. The guard.
create or replace function public.enforce_shelf_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  used int;
  allowed int;
begin
  if public.has_unlimited_shelves(new.user_id) then
    return new;
  end if;

  select count(*) into used from public.recommendation_lists where user_id = new.user_id;
  allowed := 2 + 2 * public.confirmed_referral_count(new.user_id);
  if used >= allowed then
    raise exception 'shelf_limit_reached' using errcode = '23514';
  end if;
  return new;
end;
$$;

revoke execute on function public.has_unlimited_shelves(uuid) from public;
revoke execute on function public.has_unlimited_shelves(uuid) from anon, authenticated;

-- Note for later, not changed here: confirmed_referral_count(uuid) from
-- migration 017 has the same shape — an arbitrary uid and a client grant — so
-- a signed-in user can count anyone's referrals. Low value to an attacker, but
-- it should get the same treatment.

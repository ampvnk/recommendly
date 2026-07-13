-- Shelf limits + referrals.
-- Every user starts with 2 shelves (lists). Each friend who signs up via their
-- invite link AND confirms their email unlocks +2 more. Enforced in the DB so
-- it can't be bypassed by calling the API directly.

-- 1. Track who referred whom
alter table public.profiles
  add column if not exists referred_by uuid references public.profiles(id) on delete set null;

-- 2. Signup trigger resolves the referrer's username → id (never self-referral),
--    preserving the existing username-normalisation / collision handling.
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
  ref_name text;
  ref_id uuid;
begin
  base_name := lower(regexp_replace(
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    '[^a-zA-Z0-9_]', '', 'g'));
  if char_length(base_name) < 3 then
    base_name := 'user' || substr(new.id::text, 1, 6);
  end if;
  base_name := substr(base_name, 1, 20); -- leave room for a uniqueness suffix
  final_name := base_name;

  -- Resolve the referrer by username (metadata key 'referred_by')
  ref_name := substr(lower(regexp_replace(
    coalesce(new.raw_user_meta_data->>'referred_by', ''), '[^a-zA-Z0-9_]', '', 'g')), 1, 20);
  if char_length(ref_name) >= 3 then
    select id into ref_id from public.profiles where username = ref_name;
    if ref_id = new.id then ref_id := null; end if; -- no self-referral
  end if;

  loop
    begin
      insert into public.profiles (id, username, display_name, country, birth_date, gender, referred_by)
      values (
        new.id,
        final_name,
        coalesce(new.raw_user_meta_data->>'display_name', base_name),
        coalesce(new.raw_user_meta_data->>'country', 'US'),
        nullif(new.raw_user_meta_data->>'birth_date', '')::date,
        nullif(new.raw_user_meta_data->>'gender', ''),
        ref_id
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

-- 3. Count a user's referrals — only friends who confirmed their email count,
--    so unconfirmed signups can't farm shelf slots.
create or replace function public.confirmed_referral_count(uid uuid)
returns int
language sql
security definer
set search_path = ''
stable
as $$
  select count(*)::int
  from public.profiles p
  join auth.users u on u.id = p.id
  where p.referred_by = uid and u.email_confirmed_at is not null;
$$;

-- 4. The current user's shelf allowance (client reads this via RPC)
create or replace function public.my_shelf_limit()
returns table (allowed int, referrals int)
language sql
security definer
set search_path = ''
stable
as $$
  select 2 + 2 * public.confirmed_referral_count(auth.uid()) as allowed,
         public.confirmed_referral_count(auth.uid()) as referrals;
$$;

-- 5. Enforce the limit on insert — the bulletproof layer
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
  select count(*) into used from public.recommendation_lists where user_id = new.user_id;
  allowed := 2 + 2 * public.confirmed_referral_count(new.user_id);
  if used >= allowed then
    raise exception 'shelf_limit_reached' using errcode = '23514';
  end if;
  return new;
end;
$$;

drop trigger if exists recommendation_lists_shelf_limit on public.recommendation_lists;
create trigger recommendation_lists_shelf_limit
  before insert on public.recommendation_lists
  for each row execute function public.enforce_shelf_limit();

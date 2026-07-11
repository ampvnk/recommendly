-- Recommendly is 16+ — birth_date is mandatory and must satisfy the age gate.
--
-- Enforced with a trigger instead of NOT NULL / CHECK so legacy rows (created
-- while the field was optional) don't break unrelated updates; the settings
-- form requires the field, so those users backfill on their next profile save.
-- New signups are always checked.

create or replace function public.enforce_min_age()
returns trigger as $$
begin
  if new.birth_date is null then
    raise exception 'Birth date is required — Recommendly is for ages 16 and up.';
  end if;
  if new.birth_date > (current_date - interval '16 years') then
    raise exception 'You must be at least 16 years old to use Recommendly.';
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists profiles_enforce_min_age on public.profiles;
create trigger profiles_enforce_min_age
  before insert or update of birth_date on public.profiles
  for each row execute function public.enforce_min_age();

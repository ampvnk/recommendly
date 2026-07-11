-- Run this in Supabase SQL Editor (adds optional demographic fields)

alter table public.profiles
  add column if not exists birth_date date;

alter table public.profiles
  add column if not exists gender text check (gender in ('male', 'female', 'other', 'prefer_not_to_say'));

-- Updated signup trigger — also stores birth_date and gender from metadata
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, display_name, country, birth_date, gender)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'country', 'US'),
    nullif(new.raw_user_meta_data->>'birth_date', '')::date,
    nullif(new.raw_user_meta_data->>'gender', '')
  );
  return new;
end;
$$ language plpgsql security definer;

-- ════════════════════════════════════════════════════════════════
-- Data minimisation: drop `gender`.
--
-- GDPR Art. 5(1)(c): only data that is necessary for the stated purpose may
-- be held. Nothing in the application ever read this column — the registration
-- form stopped collecting it, and its only remaining trace in the codebase was
-- a type declaration. Data with no purpose has no legal basis, so it goes.
--
-- Run in the Supabase SQL editor.
-- ════════════════════════════════════════════════════════════════

-- ── 1. Stop the signup trigger writing it ──
-- Identical to the version in 013 apart from the gender column; the pinned
-- search_path and the username normalisation/uniqueness loop are preserved.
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
begin
  base_name := lower(regexp_replace(
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    '[^a-zA-Z0-9_]', '', 'g'));
  if char_length(base_name) < 3 then
    base_name := 'user' || substr(new.id::text, 1, 6);
  end if;
  base_name := substr(base_name, 1, 20);
  final_name := base_name;
  loop
    begin
      insert into public.profiles (id, username, display_name, country, birth_date)
      values (
        new.id,
        final_name,
        coalesce(new.raw_user_meta_data->>'display_name', base_name),
        coalesce(new.raw_user_meta_data->>'country', 'US'),
        nullif(new.raw_user_meta_data->>'birth_date', '')::date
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

-- ── 2. Drop the column (erases the stored values with it) ──
alter table public.profiles drop column if exists gender;

-- ── 3. Erase it from the auth metadata too ──
-- Dropping the profiles column leaves any value that was passed at signup
-- sitting in auth.users.raw_user_meta_data. Deleting one copy while another
-- survives is not erasure.
update auth.users
set raw_user_meta_data = raw_user_meta_data - 'gender'
where raw_user_meta_data ? 'gender';

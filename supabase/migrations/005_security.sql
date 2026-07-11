-- Run this in Supabase SQL Editor — security hardening.

-- ── 1. Profiles: stop exposing birth_date / gender to the public ──
drop policy if exists "Public profiles are viewable by everyone" on public.profiles;

create policy "Users can read their own profile"
  on public.profiles for select using (auth.uid() = id);

-- Public access only through a view with safe columns
create or replace view public.public_profiles as
  select id, username, display_name, bio, avatar_url, social_links, country, favorites, created_at
  from public.profiles;

grant select on public.public_profiles to anon, authenticated;

-- ── 2. Anonymous recommendation inserts: only "new", unrated rows ──
drop policy if exists "Anyone can insert recommendations to public lists" on public.recommendations;

create policy "Anyone can insert recommendations to public lists"
  on public.recommendations for insert
  with check (
    status = 'new'
    and rating is null
    and user_note is null
    and exists (
      select 1 from public.recommendation_lists
      where id = list_id and is_public = true
    )
  );

-- ── 3. Signup trigger: survive username collisions (suffix instead of failing) ──
create or replace function public.handle_new_user()
returns trigger as $$
declare
  base_name text;
  final_name text;
  n int := 1;
begin
  base_name := coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1));
  final_name := base_name;
  loop
    begin
      insert into public.profiles (id, username, display_name, country, birth_date, gender)
      values (
        new.id,
        final_name,
        coalesce(new.raw_user_meta_data->>'display_name', base_name),
        coalesce(new.raw_user_meta_data->>'country', 'US'),
        nullif(new.raw_user_meta_data->>'birth_date', '')::date,
        nullif(new.raw_user_meta_data->>'gender', '')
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
$$ language plpgsql security definer;

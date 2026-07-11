-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles (linked to auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  display_name text,
  bio text,
  avatar_url text,
  social_links jsonb default '{}',
  country text default 'US',
  birth_date date,
  gender text check (gender in ('male', 'female', 'other', 'prefer_not_to_say')),
  favorites jsonb default '{}',
  created_at timestamptz default now() not null
);

alter table public.profiles enable row level security;

create policy "Users can read their own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- Public access only through a view with safe columns
-- (hides birth_date, gender and other private fields)
create or replace view public.public_profiles as
  select id, username, display_name, bio, avatar_url, social_links, country, favorites, created_at
  from public.profiles;

grant select on public.public_profiles to anon, authenticated;


-- Recommendation Lists
create table public.recommendation_lists (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  category text not null check (category in ('movies', 'series', 'books', 'music')),
  title text not null,
  description text,
  token text unique not null,
  is_public boolean default true not null,
  recs_public boolean default false not null,
  created_at timestamptz default now() not null
);

alter table public.recommendation_lists enable row level security;

create policy "Anyone can view public lists"
  on public.recommendation_lists for select
  using (is_public = true or auth.uid() = user_id);

create policy "Users can manage their own lists"
  on public.recommendation_lists for all
  using (auth.uid() = user_id);


-- Recommendations
create table public.recommendations (
  id uuid default uuid_generate_v4() primary key,
  list_id uuid references public.recommendation_lists(id) on delete cascade not null,
  recommender_name text,
  recommender_note text,
  item_title text not null,
  item_metadata jsonb,
  status text default 'new' not null check (status in ('new', 'completed', 'archived')),
  rating smallint check (rating between 1 and 5),
  user_note text,
  created_at timestamptz default now() not null
);

alter table public.recommendations enable row level security;

create policy "List owner can manage their recommendations"
  on public.recommendations for all
  using (
    exists (
      select 1 from public.recommendation_lists
      where id = recommendations.list_id and user_id = auth.uid()
    )
  );

create policy "Anyone can view recommendations of lists with public recs"
  on public.recommendations for select
  using (
    exists (
      select 1 from public.recommendation_lists
      where id = recommendations.list_id and recs_public = true
    )
  );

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


-- Auto-create profile on signup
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

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- Self-service account deletion (cascades to all user data)
create or replace function public.delete_user()
returns void as $$
begin
  delete from auth.users where id = auth.uid();
end;
$$ language plpgsql security definer set search_path = '';

revoke execute on function public.delete_user() from anon;
grant execute on function public.delete_user() to authenticated;


-- Indexes
create index on public.recommendation_lists (user_id);
create index on public.recommendation_lists (token);
create index on public.recommendations (list_id);
create index on public.recommendations (status);

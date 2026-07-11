-- Run this in Supabase SQL Editor if your DB was created from an older schema.sql

alter table public.recommendation_lists
  add column if not exists recs_public boolean default false not null;

create policy "Anyone can view recommendations of lists with public recs"
  on public.recommendations for select
  using (
    exists (
      select 1 from public.recommendation_lists
      where id = recommendations.list_id and recs_public = true
    )
  );

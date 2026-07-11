-- Badges: earned achievements, one row per user × badge.
-- Definitions (thresholds, names, icons) live in the app (src/lib/badges.ts);
-- the DB only records WHEN a badge was earned, so dates survive recomputes.

create table public.user_badges (
  user_id   uuid not null references public.profiles(id) on delete cascade,
  badge_id  text not null,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

alter table public.user_badges enable row level security;

-- Badges show on public profiles, so anyone may read them.
create policy "Badges are viewable by everyone"
  on public.user_badges for select
  using (true);

-- Only the owner can record their own badges (server does this on dashboard load).
create policy "Users can earn their own badges"
  on public.user_badges for insert
  with check (auth.uid() = user_id);

-- No update/delete policies: earned badges are permanent.

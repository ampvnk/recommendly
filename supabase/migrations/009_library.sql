-- Personal library: what the user has already watched / read / played / visited.
-- Filled by clicking "Watched it" on a recommendation, or added manually.

create table public.library_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null check (category in ('movies', 'series', 'books', 'music', 'games', 'podcasts', 'places')),
  item_title text not null,
  item_metadata jsonb,
  rating int check (rating between 1 and 5),
  -- Link back to the recommendation it came from (null = added manually);
  -- kept on rec delete so the library survives inbox cleanups.
  source_rec_id uuid references public.recommendations(id) on delete set null,
  created_at timestamptz not null default now()
);

create index library_items_user_idx on public.library_items (user_id, category);

alter table public.library_items enable row level security;

-- Private to the owner for now (public-profile display can come later).
create policy "Users can view their own library"
  on public.library_items for select using (auth.uid() = user_id);
create policy "Users can add to their own library"
  on public.library_items for insert with check (auth.uid() = user_id);
create policy "Users can update their own library"
  on public.library_items for update using (auth.uid() = user_id);
create policy "Users can remove from their own library"
  on public.library_items for delete using (auth.uid() = user_id);

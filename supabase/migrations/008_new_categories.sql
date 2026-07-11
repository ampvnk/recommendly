-- New categories: games, podcasts, places.
-- The category list lives in a CHECK constraint — swap it for the wider one.

alter table public.recommendation_lists
  drop constraint recommendation_lists_category_check;

alter table public.recommendation_lists
  add constraint recommendation_lists_category_check
  check (category in ('movies', 'series', 'books', 'music', 'games', 'podcasts', 'places'));

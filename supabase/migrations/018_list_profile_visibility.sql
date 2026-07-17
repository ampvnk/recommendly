-- "Unlisted" shelves. The dashboard's Public/Private recs toggle only hides
-- the received titles (recs_public); the shelf card itself always showed on
-- /u/<username> because is_public doubles as the share-link switch (RLS).
-- show_on_profile separates the two: hide the shelf from the public profile
-- while the /r/<token> share link keeps working.

alter table public.recommendation_lists
  add column if not exists show_on_profile boolean not null default true;

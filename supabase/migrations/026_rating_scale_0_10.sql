-- Ratings move from 1–5 hearts to 0.0–10.0 in tenths.
--
-- The recommendations table predates these migrations, so the name of its
-- rating check constraint is not known here; both tables are handled the same
-- way: find whatever check constraints mention the column, drop them, widen the
-- type, rescale, then put the new bound back.
--
-- Existing values are doubled. Five hearts was the top of the old scale and ten
-- is the top of the new one, so 5 → 10, 3 → 6, 1 → 2, and nobody's rating
-- changes meaning.

-- public_recommendations selects rating, and Postgres refuses to alter the type
-- of a column a view depends on, so the view goes first and is rebuilt at the
-- end exactly as migration 013 defined it.
drop view if exists public.public_recommendations;

do $$
declare
  t text;
  c record;
begin
  foreach t in array array['recommendations', 'library_items'] loop
    for c in
      select con.conname
      from pg_constraint con
      join pg_class rel on rel.oid = con.conrelid
      join pg_namespace ns on ns.oid = rel.relnamespace
      where ns.nspname = 'public'
        and rel.relname = t
        and con.contype = 'c'
        and pg_get_constraintdef(con.oid) ilike '%rating%'
    loop
      execute format('alter table public.%I drop constraint %I', t, c.conname);
    end loop;

    -- Guarded on the column still being an integer type, so re-running this
    -- migration cannot double the values a second time.
    if exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = t
        and column_name = 'rating' and data_type in ('integer', 'smallint', 'bigint')
    ) then
      execute format('alter table public.%I alter column rating type numeric(3,1) using rating::numeric(3,1)', t);
      execute format('update public.%I set rating = rating * 2 where rating is not null', t);
    end if;

    execute format(
      'alter table public.%I add constraint %I check (rating is null or (rating >= 0 and rating <= 10))',
      t, t || '_rating_range');
  end loop;
end $$;

-- Verbatim from 013, including the security barrier: this view is what keeps
-- the owner's private user_note out of anonymous reads.
create view public.public_recommendations
with (security_barrier = true) as
  select r.id, r.list_id, r.item_title, r.item_metadata, r.rating, r.status, r.recommender_name
  from public.recommendations r
  where exists (
    select 1 from public.recommendation_lists l
    where l.id = r.list_id and l.recs_public = true and l.is_public = true
  );

grant select on public.public_recommendations to anon, authenticated;

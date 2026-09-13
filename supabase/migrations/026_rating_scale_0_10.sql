-- Ratings move from 1–5 hearts to 0.0–10.0 in tenths.
--
-- Existing values are doubled: five hearts was the top of the old scale and ten
-- is the top of the new one, so 5 → 10, 3 → 6, 1 → 2, and nobody's rating
-- changes meaning.
--
-- Three things depend on this column and all of them block ALTER TYPE, so each
-- is taken down and rebuilt here:
--   · the check constraint bounding it to 1–5
--   · the public_recommendations view, which selects it
--   · the anonymous-insert policy, whose WITH CHECK reads `rating is null`
-- Run the whole file at once. Supabase's SQL editor wraps it in a single
-- transaction, so a failure anywhere leaves the database exactly as it was.

-- ── 1. Take down the dependents ──
drop view if exists public.public_recommendations;
drop policy if exists "Anyone can insert recommendations to public lists" on public.recommendations;

-- ── 2. Widen and rescale ──
do $$
declare
  t text;
  c record;
  blocker text;
begin
  -- Fail with something readable if a policy this file does not know about
  -- still reads the column, instead of the bare Postgres error.
  select string_agg(policyname, ', ') into blocker
  from pg_policies
  where schemaname = 'public'
    and tablename in ('recommendations', 'library_items')
    and coalesce(qual, '') || coalesce(with_check, '') ilike '%rating%';
  if blocker is not null then
    raise exception
      'A policy still depends on rating: %. Drop it above, and recreate it below.', blocker;
  end if;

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

-- ── 3. Put the dependents back, verbatim ──

-- From migration 022. A stranger may only add an unrated, unseen row, and may
-- only claim it as their own.
create policy "Anyone can insert recommendations to public lists"
  on public.recommendations for insert
  with check (
    status = 'new'
    and rating is null
    and user_note is null
    and (recommender_id is null or recommender_id = auth.uid())
    and exists (
      select 1 from public.recommendation_lists
      where id = list_id and is_public = true
    )
  );

-- From migration 013, security barrier included: this view is what keeps the
-- owner's private user_note out of anonymous reads.
create view public.public_recommendations
with (security_barrier = true) as
  select r.id, r.list_id, r.item_title, r.item_metadata, r.rating, r.status, r.recommender_name
  from public.recommendations r
  where exists (
    select 1 from public.recommendation_lists l
    where l.id = r.list_id and l.recs_public = true and l.is_public = true
  );

grant select on public.public_recommendations to anon, authenticated;

-- Verified recommender identity. When a signed-in user submits a
-- recommendation we store *who* they are, so the list owner sees a real,
-- unspoofable link to their profile instead of just a typed-in name.
--
-- Anonymous submissions keep working exactly as before (recommender_id null).

alter table public.recommendations
  add column if not exists recommender_id uuid references public.profiles(id) on delete set null;

create index if not exists recommendations_recommender_idx
  on public.recommendations (recommender_id);

-- Tighten the public insert policy: the column may only ever be NULL (an
-- anonymous submission) or the submitter's OWN id. Nobody can post under
-- someone else's name — the DB enforces it, not just the API.
drop policy if exists "Anyone can insert recommendations to public lists" on public.recommendations;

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

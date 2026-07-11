-- Feedback management from the admin panel.

-- Resolved flag for triage
alter table public.feedback add column if not exists resolved boolean not null default false;

-- Admins may read, resolve and delete feedback (submitting stays open to everyone)
create policy "Admins can read feedback"
  on public.feedback for select
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

create policy "Admins can update feedback"
  on public.feedback for update
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

create policy "Admins can delete feedback"
  on public.feedback for delete
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

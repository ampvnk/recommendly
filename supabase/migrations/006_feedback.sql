-- Run this in Supabase SQL Editor — beta feedback / bug reports.

create table if not exists public.feedback (
  id uuid default uuid_generate_v4() primary key,
  type text not null default 'bug' check (type in ('bug', 'idea', 'other')),
  message text not null,
  email text,
  user_id uuid references auth.users on delete set null,
  page text,
  created_at timestamptz default now() not null
);

alter table public.feedback enable row level security;

-- Anyone (incl. anonymous) may submit feedback, but only short, sane payloads.
create policy "Anyone can submit feedback"
  on public.feedback for insert
  with check (
    char_length(message) between 1 and 2000
    and (email is null or char_length(email) <= 200)
  );

-- No public reads — only the project owner sees feedback in the Supabase dashboard.

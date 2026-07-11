-- Add country to profiles
alter table public.profiles add column if not exists country text default 'US';

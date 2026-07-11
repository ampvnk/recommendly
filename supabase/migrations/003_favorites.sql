-- Run this in Supabase SQL Editor — taste/favorites from onboarding

alter table public.profiles
  add column if not exists favorites jsonb default '{}';

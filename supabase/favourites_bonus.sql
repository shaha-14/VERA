-- VÉRA Bonus — Standalone public.favourites table with strict RLS policies
-- Run this script in Supabase Dashboard: SQL Editor -> New Query -> Run

create table if not exists public.favourites (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id integer not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create index if not exists idx_favourites_user_id on public.favourites (user_id);

alter table public.favourites enable row level security;

drop policy if exists "Users can view own favourites" on public.favourites;
create policy "Users can view own favourites"
  on public.favourites
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own favourites" on public.favourites;
create policy "Users can insert own favourites"
  on public.favourites
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own favourites" on public.favourites;
create policy "Users can update own favourites"
  on public.favourites
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own favourites" on public.favourites;
create policy "Users can delete own favourites"
  on public.favourites
  for delete
  using (auth.uid() = user_id);

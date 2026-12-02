-- Private preferences, favorites, and temporary skips for signed-in users.
-- Anonymous sessions can continue using the local browser without storing a cloud profile.
create table if not exists public.budget_belly_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  profile jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.budget_belly_profiles enable row level security;

drop policy if exists "Users can read their own Budget Belly profile" on public.budget_belly_profiles;
create policy "Users can read their own Budget Belly profile"
  on public.budget_belly_profiles for select to authenticated
  using (user_id = (select auth.uid()) and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), true) = false);

drop policy if exists "Users can create their own Budget Belly profile" on public.budget_belly_profiles;
create policy "Users can create their own Budget Belly profile"
  on public.budget_belly_profiles for insert to authenticated
  with check (user_id = (select auth.uid()) and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), true) = false);

drop policy if exists "Users can update their own Budget Belly profile" on public.budget_belly_profiles;
create policy "Users can update their own Budget Belly profile"
  on public.budget_belly_profiles for update to authenticated
  using (user_id = (select auth.uid()) and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), true) = false)
  with check (user_id = (select auth.uid()) and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), true) = false);

grant select, insert, update on public.budget_belly_profiles to authenticated;
revoke all on public.budget_belly_profiles from anon;

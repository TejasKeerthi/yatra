begin;

create table if not exists public.traveler_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 80),
  interests text[] not null default '{}' check (
    cardinality(interests) <= 6 and
    interests <@ array['Trekking & adventure', 'Pilgrimages', 'History & culture',
      'Beaches & waterfronts', 'Wildlife & nature', 'Markets & city life']::text[]
  ),
  region text not null default '' check (char_length(region) <= 100),
  pace text not null default 'any' check (pace in ('relaxed', 'active', 'any'))
);

alter table public.traveler_profiles enable row level security;
revoke all on public.traveler_profiles from anon, authenticated;
grant select, insert, update on public.traveler_profiles to authenticated;

drop policy if exists "Travelers read own profile" on public.traveler_profiles;
create policy "Travelers read own profile" on public.traveler_profiles
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Travelers create own profile" on public.traveler_profiles;
create policy "Travelers create own profile" on public.traveler_profiles
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Travelers edit own profile" on public.traveler_profiles;
create policy "Travelers edit own profile" on public.traveler_profiles
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

commit;

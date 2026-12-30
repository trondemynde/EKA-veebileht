-- Kuhu kadusid mummud? — Supabase production foundation.
-- Run this once in the Supabase SQL Editor (or via the Supabase CLI), then
-- apply supabase/seed.sql. The app selects this backend when
-- EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY are set.

create extension if not exists pgcrypto;

create table if not exists public.insects (
  id text primary key,
  code text not null unique,
  number text not null,
  name_et text not null,
  name_latin text not null,
  description text not null,
  fact text,
  taxon_group text not null,
  red_list_status text not null check (red_list_status in ('CR', 'EN', 'VU', 'LC')),
  habitat text,
  location_label text,
  location_county text,
  location_lat double precision,
  location_lng double precision,
  radius_km integer,
  image_url text,
  audio_url text,
  created_at timestamptz not null default now()
);

-- Earlier schema versions only allowed CR/EN/VU; the current collection has
-- Least Concern species too.
alter table public.insects drop constraint if exists insects_red_list_status_check;
alter table public.insects
  add constraint insects_red_list_status_check
  check (red_list_status in ('CR', 'EN', 'VU', 'LC'));

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null,
  collection text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  insect_id text not null references public.insects(id),
  scanned_at timestamptz not null default now(),
  source text not null default 'qr' check (source in ('qr', 'manual', 'demo', 'game'))
);

create index if not exists scans_user_idx on public.scans (user_id, scanned_at desc);
create index if not exists scans_insect_idx on public.scans (insect_id);

-- Per-account game progression. The table is ready for the cloud-save adapter;
-- the current mobile/web client still keeps its bar progress in AsyncStorage.
create table if not exists public.game_saves (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Create a profile automatically after Supabase Auth signup. The name comes
-- from the metadata passed by SupabaseBackend.signUp.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'name', split_part(coalesce(new.email, ''), '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for accounts created before the trigger existed.
insert into public.profiles (id, email, name)
select
  id,
  coalesce(email, ''),
  coalesce(raw_user_meta_data ->> 'name', split_part(coalesce(email, ''), '@', 1))
from auth.users
on conflict (id) do nothing;

-- Keep the denormalised collection array in sync with scan history.
create or replace function public.add_scan_to_collection()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  update public.profiles
  set collection = array_append(collection, new.insect_id)
  where id = new.user_id
    and not (new.insect_id = any(collection));
  return new;
end;
$$;

drop trigger if exists on_scan_created on public.scans;
create trigger on_scan_created
  after insert on public.scans
  for each row execute function public.add_scan_to_collection();

create or replace function public.remove_scan_from_collection()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if not exists (
    select 1 from public.scans
    where user_id = old.user_id and insect_id = old.insect_id
  ) then
    update public.profiles
    set collection = array_remove(collection, old.insect_id)
    where id = old.user_id;
  end if;
  return old;
end;
$$;

drop trigger if exists on_scan_deleted on public.scans;
create trigger on_scan_deleted
  after delete on public.scans
  for each row execute function public.remove_scan_from_collection();

-- Row-level security: the anon key is public, so every account table must
-- enforce ownership in Postgres rather than in the client.
alter table public.insects enable row level security;
alter table public.profiles enable row level security;
alter table public.scans enable row level security;
alter table public.game_saves enable row level security;

drop policy if exists "insects are public" on public.insects;
create policy "insects are public"
  on public.insects for select
  using (true);

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "update own profile" on public.profiles;
create policy "update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "read own scans" on public.scans;
create policy "read own scans"
  on public.scans for select
  using (auth.uid() = user_id);

drop policy if exists "insert own scans" on public.scans;
create policy "insert own scans"
  on public.scans for insert
  with check (auth.uid() = user_id);

drop policy if exists "delete own scans" on public.scans;
create policy "delete own scans"
  on public.scans for delete
  using (auth.uid() = user_id);

drop policy if exists "manage own game save" on public.game_saves;
create policy "manage own game save"
  on public.game_saves for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Explicit grants for Supabase's API roles. RLS above remains the boundary.
grant usage on schema public to anon, authenticated;
grant select on public.insects to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, delete on public.scans to authenticated;
grant select, insert, update, delete on public.game_saves to authenticated;

-- Older versions of this schema exposed a public collection_progress view.
-- It is not used by the app and is locked down here rather than left public.
do $$
begin
  if exists (
    select 1 from pg_views
    where schemaname = 'public' and viewname = 'collection_progress'
  ) then
    execute 'alter view public.collection_progress set (security_invoker = true)';
  end if;
end $$;

-- Kuhu kadusid mummud? — optional Supabase/Postgres schema.
-- The Expo demo works without this file. Use it when deploying the REST/Supabase
-- production variant described in docs/BACKEND.md.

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
  red_list_status text not null check (red_list_status in ('CR', 'EN', 'VU')),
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

-- Create a profile automatically after Supabase Auth signup.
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

alter table public.insects enable row level security;
alter table public.profiles enable row level security;
alter table public.scans enable row level security;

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

-- Public, read-only collection progress view.
create or replace view public.collection_progress as
select
  p.id as user_id,
  cardinality(p.collection) as collected_count,
  (select count(*) from public.insects) as total_count
from public.profiles p;

-- KisanMitra Phase 02 Core Schema
-- Tables: profiles, crops, listings, listing_photos
-- Security: Row Level Security (RLS) enabled on every table.
-- Note: Keep private phone numbers out of public listing reads.

create extension if not exists "pgcrypto";

-- Helper to maintain updated_at timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. Profiles (extends auth.users; no self-assigned admin roles)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 2 and 80),
  preferred_locale text not null default 'en' check (preferred_locale in ('en', 'hi', 'mr')),
  is_farmer boolean not null default true,
  is_buyer boolean not null default true,
  state text check (state is null or char_length(trim(state)) <= 60),
  district text check (district is null or char_length(trim(district)) <= 60),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Automatically create a safe default profile when a user registers
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_display_name text;
  v_locale text;
begin
  v_display_name := nullif(trim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), '');
  if v_display_name is null or char_length(v_display_name) < 2 then
    v_display_name := split_part(coalesce(new.email, 'farmer'), '@', 1);
  end if;
  if char_length(v_display_name) < 2 then
    v_display_name := 'Farmer';
  end if;
  v_display_name := left(v_display_name, 80);

  v_locale := coalesce(new.raw_user_meta_data ->> 'preferred_locale', 'en');
  if v_locale not in ('en', 'hi', 'mr') then
    v_locale := 'en';
  end if;

  insert into public.profiles (id, display_name, preferred_locale)
  values (new.id, v_display_name, v_locale)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Crops catalog (locale-independent slugs)
create table if not exists public.crops (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  category text not null check (
    category in ('grains', 'pulses', 'vegetables', 'fruits', 'oilseeds', 'fibre', 'other')
  ),
  name_en text not null,
  name_hi text not null,
  name_mr text not null,
  synonyms text[] not null default '{}',
  reviewed boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists crops_set_updated_at on public.crops;
create trigger crops_set_updated_at
  before update on public.crops
  for each row execute function public.set_updated_at();

-- 3. Crop listings (internal quantities normalized to kg, prices numeric INR/kg)
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  crop_id uuid references public.crops (id) on delete restrict,
  custom_crop_name text check (
    custom_crop_name is null or char_length(trim(custom_crop_name)) between 2 and 60
  ),
  variety text check (variety is null or char_length(trim(variety)) <= 60),
  grade text not null default 'standard' check (grade in ('a', 'b', 'standard')),
  quantity_kg numeric(12, 2) not null check (quantity_kg > 0),
  display_unit text not null default 'kg' check (display_unit in ('kg', 'quintal')),
  price_per_kg numeric(12, 2) not null check (price_per_kg > 0),
  harvest_date date,
  state text not null check (char_length(trim(state)) between 2 and 60),
  district text not null check (char_length(trim(district)) between 2 and 60),
  village text check (village is null or char_length(trim(village)) <= 60),
  description text check (description is null or char_length(description) <= 1000),
  status text not null default 'draft' check (
    status in ('draft', 'active', 'paused', 'sold', 'archived')
  ),
  contact_consent boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint listings_crop_or_custom check (crop_id is not null or custom_crop_name is not null)
);

create index if not exists idx_listings_status_published
  on public.listings (status, published_at desc);
create index if not exists idx_listings_owner on public.listings (owner_id);
create index if not exists idx_listings_crop on public.listings (crop_id);
create index if not exists idx_listings_location on public.listings (state, district);

drop trigger if exists listings_set_updated_at on public.listings;
create trigger listings_set_updated_at
  before update on public.listings
  for each row execute function public.set_updated_at();

-- 4. Listing photos (object ownership stored in Supabase Storage)
create table if not exists public.listing_photos (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  storage_path text not null check (char_length(trim(storage_path)) > 0),
  alt_text text not null default '' check (char_length(alt_text) <= 160),
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_listing_photos_listing
  on public.listing_photos (listing_id, sort_order asc);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.crops enable row level security;
alter table public.listings enable row level security;
alter table public.listing_photos enable row level security;

-- Profiles RLS: strict self-only access
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Crops RLS: public read of reviewed catalog only
drop policy if exists "crops_select_reviewed" on public.crops;
create policy "crops_select_reviewed"
  on public.crops for select
  using (reviewed = true);

-- Listings RLS: public reads only active listings; owners manage their own
drop policy if exists "listings_select_active_or_own" on public.listings;
create policy "listings_select_active_or_own"
  on public.listings for select
  using (status = 'active' or auth.uid() = owner_id);

drop policy if exists "listings_insert_own" on public.listings;
create policy "listings_insert_own"
  on public.listings for insert
  with check (auth.uid() = owner_id);

drop policy if exists "listings_update_own" on public.listings;
create policy "listings_update_own"
  on public.listings for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "listings_delete_own" on public.listings;
create policy "listings_delete_own"
  on public.listings for delete
  using (auth.uid() = owner_id);

-- Listing Photos RLS
drop policy if exists "listing_photos_select_active_or_own" on public.listing_photos;
create policy "listing_photos_select_active_or_own"
  on public.listing_photos for select
  using (
    auth.uid() = owner_id
    or exists (
      select 1 from public.listings l
      where l.id = listing_id and l.status = 'active'
    )
  );

drop policy if exists "listing_photos_insert_own" on public.listing_photos;
create policy "listing_photos_insert_own"
  on public.listing_photos for insert
  with check (
    auth.uid() = owner_id
    and exists (
      select 1 from public.listings l
      where l.id = listing_id and l.owner_id = auth.uid()
    )
  );

drop policy if exists "listing_photos_delete_own" on public.listing_photos;
create policy "listing_photos_delete_own"
  on public.listing_photos for delete
  using (auth.uid() = owner_id);

-- Supabase Storage bucket for crop listing photos (private by default until signed/published)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'listing-photos',
  'listing-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

drop policy if exists "storage_listing_photos_insert_own" on storage.objects;
create policy "storage_listing_photos_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "storage_listing_photos_select_own" on storage.objects;
create policy "storage_listing_photos_select_own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "storage_listing_photos_delete_own" on storage.objects;
create policy "storage_listing_photos_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- KisanMitra Phase 05B Schema: Collective Selling Groups
-- Prevents duplicate memberships and duplicate stock allocations via unique constraints.

create table if not exists public.selling_groups (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 3 and 100),
  crop_slug text not null check (crop_slug ~ '^[a-z0-9-]+$'),
  target_quantity_kg numeric(12, 2) not null check (target_quantity_kg > 0),
  target_price_per_kg numeric(12, 2) check (
    target_price_per_kg is null or target_price_per_kg > 0
  ),
  state text not null check (char_length(trim(state)) between 2 and 60),
  district text not null check (char_length(trim(district)) between 2 and 60),
  status text not null default 'open' check (
    status in ('open', 'ready', 'listed', 'closed')
  ),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_selling_groups_status
  on public.selling_groups (status, created_at desc);

drop trigger if exists selling_groups_set_updated_at on public.selling_groups;
create trigger selling_groups_set_updated_at
  before update on public.selling_groups
  for each row execute function public.set_updated_at();

create table if not exists public.group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.selling_groups (id) on delete cascade,
  farmer_id uuid not null references public.profiles (id) on delete cascade,
  pledged_quantity_kg numeric(12, 2) not null check (pledged_quantity_kg > 0),
  status text not null default 'joined' check (status in ('joined', 'withdrawn')),
  created_at timestamptz not null default timezone('utc', now()),
  unique (group_id, farmer_id)
);

create table if not exists public.stock_reservations (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.selling_groups (id) on delete cascade,
  listing_id uuid not null references public.listings (id) on delete cascade,
  farmer_id uuid not null references public.profiles (id) on delete cascade,
  reserved_kg numeric(12, 2) not null check (reserved_kg > 0),
  status text not null default 'reserved' check (
    status in ('reserved', 'released', 'committed')
  ),
  created_at timestamptz not null default timezone('utc', now()),
  unique (group_id, listing_id)
);

alter table public.selling_groups enable row level security;
alter table public.group_members enable row level security;
alter table public.stock_reservations enable row level security;

drop policy if exists "selling_groups_select_public" on public.selling_groups;
create policy "selling_groups_select_public"
  on public.selling_groups for select
  using (status in ('open', 'ready', 'listed') or auth.uid() = creator_id);

drop policy if exists "selling_groups_insert_own" on public.selling_groups;
create policy "selling_groups_insert_own"
  on public.selling_groups for insert
  with check (auth.uid() = creator_id);

drop policy if exists "selling_groups_update_own" on public.selling_groups;
create policy "selling_groups_update_own"
  on public.selling_groups for update
  using (auth.uid() = creator_id)
  with check (auth.uid() = creator_id);

drop policy if exists "group_members_select_public" on public.group_members;
create policy "group_members_select_public"
  on public.group_members for select
  using (true);

drop policy if exists "group_members_insert_own" on public.group_members;
create policy "group_members_insert_own"
  on public.group_members for insert
  with check (auth.uid() = farmer_id);

drop policy if exists "group_members_update_own" on public.group_members;
create policy "group_members_update_own"
  on public.group_members for update
  using (auth.uid() = farmer_id)
  with check (auth.uid() = farmer_id);

drop policy if exists "stock_reservations_select_own_or_creator" on public.stock_reservations;
create policy "stock_reservations_select_own_or_creator"
  on public.stock_reservations for select
  using (
    auth.uid() = farmer_id
    or exists (
      select 1 from public.selling_groups g
      where g.id = group_id and g.creator_id = auth.uid()
    )
  );

drop policy if exists "stock_reservations_insert_own" on public.stock_reservations;
create policy "stock_reservations_insert_own"
  on public.stock_reservations for insert
  with check (
    auth.uid() = farmer_id
    and exists (
      select 1 from public.listings l
      where l.id = listing_id and l.owner_id = auth.uid() and l.status = 'active'
    )
  );

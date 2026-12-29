-- KisanMitra Phase 05 Schema: offers, buyer_requests, demand_replies, reports
-- Note: Acceptance records trade intent only — no payments or ownership transfers.

-- 1. Offers on crop listings
create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  buyer_id uuid not null references public.profiles (id) on delete cascade,
  quantity_kg numeric(12, 2) not null check (quantity_kg > 0),
  offered_price_per_kg numeric(12, 2) not null check (offered_price_per_kg > 0),
  pickup_option text not null default 'buyer_pickup' check (
    pickup_option in ('buyer_pickup', 'farm_gate', 'negotiable')
  ),
  message text check (message is null or char_length(message) <= 500),
  status text not null default 'pending' check (
    status in ('pending', 'accepted', 'declined', 'cancelled')
  ),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_offers_listing on public.offers (listing_id);
create index if not exists idx_offers_buyer on public.offers (buyer_id);

drop trigger if exists offers_set_updated_at on public.offers;
create trigger offers_set_updated_at
  before update on public.offers
  for each row execute function public.set_updated_at();

-- 2. Buyer demand board requests
create table if not exists public.buyer_requests (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles (id) on delete cascade,
  crop_slug text check (crop_slug is null or crop_slug ~ '^[a-z0-9-]+$'),
  custom_crop_name text check (
    custom_crop_name is null or char_length(trim(custom_crop_name)) between 2 and 60
  ),
  quantity_kg numeric(12, 2) not null check (quantity_kg > 0),
  display_unit text not null default 'quintal' check (display_unit in ('kg', 'quintal')),
  target_price_per_kg numeric(12, 2) check (
    target_price_per_kg is null or target_price_per_kg > 0
  ),
  state text not null check (char_length(trim(state)) between 2 and 60),
  district text not null check (char_length(trim(district)) between 2 and 60),
  due_date date,
  notes text check (notes is null or char_length(notes) <= 600),
  status text not null default 'open' check (status in ('open', 'closed', 'expired')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint buyer_requests_crop_present check (
    crop_slug is not null or custom_crop_name is not null
  )
);

create index if not exists idx_buyer_requests_status
  on public.buyer_requests (status, created_at desc);
create index if not exists idx_buyer_requests_buyer on public.buyer_requests (buyer_id);

drop trigger if exists buyer_requests_set_updated_at on public.buyer_requests;
create trigger buyer_requests_set_updated_at
  before update on public.buyer_requests
  for each row execute function public.set_updated_at();

-- 3. Farmer replies to buyer demand requests
create table if not exists public.demand_replies (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.buyer_requests (id) on delete cascade,
  farmer_id uuid not null references public.profiles (id) on delete cascade,
  listing_id uuid references public.listings (id) on delete set null,
  message text not null check (char_length(trim(message)) between 2 and 500),
  status text not null default 'sent' check (status in ('sent', 'seen', 'closed')),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_demand_replies_request on public.demand_replies (request_id);

-- 4. Content moderation reports (basic Phase 05 mechanism)
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_type text not null check (target_type in ('listing', 'buyer_request')),
  target_id text not null check (char_length(trim(target_id)) > 0),
  reason text not null check (char_length(trim(reason)) between 4 and 400),
  status text not null default 'open' check (status in ('open', 'reviewed', 'dismissed')),
  created_at timestamptz not null default timezone('utc', now())
);

-- Enable RLS
alter table public.offers enable row level security;
alter table public.buyer_requests enable row level security;
alter table public.demand_replies enable row level security;
alter table public.reports enable row level security;

-- Offers RLS: only buyer or relevant listing owner can view/update
drop policy if exists "offers_select_participants" on public.offers;
create policy "offers_select_participants"
  on public.offers for select
  using (
    auth.uid() = buyer_id
    or exists (
      select 1 from public.listings l
      where l.id = listing_id and l.owner_id = auth.uid()
    )
  );

drop policy if exists "offers_insert_buyer" on public.offers;
create policy "offers_insert_buyer"
  on public.offers for insert
  with check (
    auth.uid() = buyer_id
    and exists (
      select 1 from public.listings l
      where l.id = listing_id and l.status = 'active' and l.owner_id <> auth.uid()
    )
  );

drop policy if exists "offers_update_participants" on public.offers;
create policy "offers_update_participants"
  on public.offers for update
  using (
    auth.uid() = buyer_id
    or exists (
      select 1 from public.listings l
      where l.id = listing_id and l.owner_id = auth.uid()
    )
  );

-- Buyer requests RLS: open requests are public; owners manage their own
drop policy if exists "buyer_requests_select_open_or_own" on public.buyer_requests;
create policy "buyer_requests_select_open_or_own"
  on public.buyer_requests for select
  using (status = 'open' or auth.uid() = buyer_id);

drop policy if exists "buyer_requests_insert_own" on public.buyer_requests;
create policy "buyer_requests_insert_own"
  on public.buyer_requests for insert
  with check (auth.uid() = buyer_id);

drop policy if exists "buyer_requests_update_own" on public.buyer_requests;
create policy "buyer_requests_update_own"
  on public.buyer_requests for update
  using (auth.uid() = buyer_id)
  with check (auth.uid() = buyer_id);

-- Demand replies RLS
drop policy if exists "demand_replies_select_participants" on public.demand_replies;
create policy "demand_replies_select_participants"
  on public.demand_replies for select
  using (
    auth.uid() = farmer_id
    or exists (
      select 1 from public.buyer_requests r
      where r.id = request_id and r.buyer_id = auth.uid()
    )
  );

drop policy if exists "demand_replies_insert_farmer" on public.demand_replies;
create policy "demand_replies_insert_farmer"
  on public.demand_replies for insert
  with check (auth.uid() = farmer_id);

-- Reports RLS: reporters can create and see only their own reports
drop policy if exists "reports_insert_own" on public.reports;
create policy "reports_insert_own"
  on public.reports for insert
  with check (auth.uid() = reporter_id);

drop policy if exists "reports_select_own" on public.reports;
create policy "reports_select_own"
  on public.reports for select
  using (auth.uid() = reporter_id);

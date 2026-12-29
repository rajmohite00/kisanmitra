-- KisanMitra Phase 13 Schema: Personal Farm Income & Expense Records
-- Strictly private to the owning farmer (RLS).

create table if not exists public.farm_records (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  record_date date not null,
  record_type text not null check (record_type in ('income', 'expense')),
  category text not null check (char_length(trim(category)) between 2 and 60),
  amount_inr numeric(12, 2) not null check (amount_inr > 0),
  note text check (note is null or char_length(note) <= 300),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_farm_records_owner_date
  on public.farm_records (owner_id, record_date desc);

alter table public.farm_records enable row level security;

drop policy if exists "farm_records_select_own" on public.farm_records;
create policy "farm_records_select_own"
  on public.farm_records for select
  using (auth.uid() = owner_id);

drop policy if exists "farm_records_insert_own" on public.farm_records;
create policy "farm_records_insert_own"
  on public.farm_records for insert
  with check (auth.uid() = owner_id);

drop policy if exists "farm_records_delete_own" on public.farm_records;
create policy "farm_records_delete_own"
  on public.farm_records for delete
  using (auth.uid() = owner_id);

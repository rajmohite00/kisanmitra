-- KisanMitra Phase 11A Schema: AI Crop Health History
-- Strict owner-only access so private farm health logs are never exposed publicly.

create table if not exists public.crop_health_logs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  crop_slug text not null check (crop_slug ~ '^[a-z0-9-]+$'),
  symptoms text[] not null default '{}',
  notes text check (notes is null or char_length(notes) <= 800),
  source_mode text not null default 'symptom_checklist' check (
    source_mode in ('symptom_checklist', 'vision_ai')
  ),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_crop_health_logs_owner
  on public.crop_health_logs (owner_id, created_at desc);

alter table public.crop_health_logs enable row level security;

drop policy if exists "crop_health_logs_select_own" on public.crop_health_logs;
create policy "crop_health_logs_select_own"
  on public.crop_health_logs for select
  using (auth.uid() = owner_id);

drop policy if exists "crop_health_logs_insert_own" on public.crop_health_logs;
create policy "crop_health_logs_insert_own"
  on public.crop_health_logs for insert
  with check (auth.uid() = owner_id);

drop policy if exists "crop_health_logs_delete_own" on public.crop_health_logs;
create policy "crop_health_logs_delete_own"
  on public.crop_health_logs for delete
  using (auth.uid() = owner_id);

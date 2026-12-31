-- Phase I: Crop Health History logs & compressed photos in Supabase Storage

create table if not exists public.crop_health_logs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  crop_slug text not null,
  notes text,
  image_url text,
  created_at timestamptz not null default now()
);

create index if not exists idx_crop_health_logs_owner_created
  on public.crop_health_logs (owner_id, created_at desc);

alter table public.crop_health_logs enable row level security;

drop policy if exists "crop_health_logs_owner_select" on public.crop_health_logs;
create policy "crop_health_logs_owner_select"
  on public.crop_health_logs for select
  to authenticated
  using (auth.uid() = owner_id);

drop policy if exists "crop_health_logs_owner_insert" on public.crop_health_logs;
create policy "crop_health_logs_owner_insert"
  on public.crop_health_logs for insert
  to authenticated
  with check (auth.uid() = owner_id);

drop policy if exists "crop_health_logs_owner_delete" on public.crop_health_logs;
create policy "crop_health_logs_owner_delete"
  on public.crop_health_logs for delete
  to authenticated
  using (auth.uid() = owner_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'crop-health-photos',
  'crop-health-photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "crop_health_photos_public_read" on storage.objects;
create policy "crop_health_photos_public_read"
  on storage.objects for select
  using (bucket_id = 'crop-health-photos');

drop policy if exists "crop_health_photos_owner_insert" on storage.objects;
create policy "crop_health_photos_owner_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'crop-health-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "crop_health_photos_owner_delete" on storage.objects;
create policy "crop_health_photos_owner_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'crop-health-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

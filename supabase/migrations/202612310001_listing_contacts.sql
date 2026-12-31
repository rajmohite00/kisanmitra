-- Separate listing contact from searchable listings and private account data.
create schema if not exists km_private;
revoke all on schema km_private from public, anon, authenticated;
create table km_private.listing_contacts (
  listing_id uuid primary key references public.listings(id) on delete cascade,
  phone text not null check (phone ~ '^[6-9][0-9]{9}$')
);
alter table km_private.listing_contacts enable row level security;

create function public.set_listing_phone(p_id uuid, p_phone text, p_consent boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.listings set contact_consent = p_consent
    where id = p_id and owner_id = auth.uid();
  if not found then raise exception 'Listing unavailable'; end if;
  if p_consent then
    insert into km_private.listing_contacts values (p_id,p_phone)
      on conflict (listing_id) do update set phone = excluded.phone;
  else
    delete from km_private.listing_contacts where listing_id = p_id;
  end if;
end $$;

-- An invalid phone rolls back the listing as well.
create function public.publish_crop(p_listing jsonb, p_phone text, p_consent boolean)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  item public.listings;
  new_id uuid;
begin
  if auth.uid() is null or p_consent is not true then raise exception 'Consent required'; end if;
  item := jsonb_populate_record(null::public.listings,p_listing);
  insert into public.listings(owner_id,crop_id,custom_crop_name,variety,grade,quantity_kg,
    display_unit,price_per_kg,harvest_date,state,district,village,description,status,published_at)
  values(auth.uid(),item.crop_id,item.custom_crop_name,item.variety,item.grade,item.quantity_kg,
    item.display_unit,item.price_per_kg,item.harvest_date,item.state,item.district,item.village,
    item.description,'active',now()) returning id into new_id;
  perform public.set_listing_phone(new_id,p_phone,true);
  return new_id;
end $$;

create table km_private.contact_limits (
  viewer uuid primary key references public.profiles(id) on delete cascade,
  started timestamptz not null, hits integer not null
);
alter table km_private.contact_limits enable row level security;

create function public.reveal_listing_contact(p_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare result jsonb;
begin
  if auth.uid() is null then return null; end if;
  select jsonb_build_object('phone',c.phone,'name',p.display_name) into result
    from public.listings l join km_private.listing_contacts c on c.listing_id=l.id
    join public.profiles p on p.id=l.owner_id
    where l.id=p_id and l.status='active' and l.contact_consent;
  if result is null then return null; end if;
  insert into km_private.contact_limits as t values(auth.uid(), now(), 1)
    on conflict (viewer) do update set
      hits=case when t.started <= now()-interval '1 hour' then 1 else t.hits+1 end,
      started=case when t.started <= now()-interval '1 hour' then now() else t.started end
    where t.hits < 30 or t.started <= now()-interval '1 hour';
  if not found then return jsonb_build_object('limited',true); end if;
  return result;
end $$;
revoke execute on function public.set_listing_phone(uuid,text,boolean), public.publish_crop(jsonb,text,boolean), public.reveal_listing_contact(uuid) from public, anon;
grant execute on function public.set_listing_phone(uuid,text,boolean), public.publish_crop(jsonb,text,boolean), public.reveal_listing_contact(uuid) to authenticated;

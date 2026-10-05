-- Rushayat V1 Phase 4M catalog image storage foundation
-- Product images are storefront assets, not private customer/payment data.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg','image/png','image/webp']::text[]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists product_images_storage_public_read on storage.objects;
create policy product_images_storage_public_read
on storage.objects for select
to public
using (bucket_id = 'product-images');

drop policy if exists product_images_storage_admin_insert on storage.objects;
create policy product_images_storage_admin_insert
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'product-images'
  and public.is_admin(auth.uid())
);

drop policy if exists product_images_storage_admin_update on storage.objects;
create policy product_images_storage_admin_update
on storage.objects for update
to authenticated
using (
  bucket_id = 'product-images'
  and public.is_admin(auth.uid())
)
with check (
  bucket_id = 'product-images'
  and public.is_admin(auth.uid())
);

drop policy if exists product_images_storage_admin_delete on storage.objects;
create policy product_images_storage_admin_delete
on storage.objects for delete
to authenticated
using (
  bucket_id = 'product-images'
  and public.is_admin(auth.uid())
);

create or replace function private.admin_add_product_image(
  p_product_id uuid,
  p_variation_id uuid,
  p_storage_path text,
  p_sort_order integer,
  p_is_primary boolean,
  p_alt_text text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'Admin access required.';
  end if;

  if not exists (select 1 from public.products where id = p_product_id) then
    raise exception 'Product not found.';
  end if;

  if p_variation_id is not null and not exists (
    select 1 from public.product_variations
    where id = p_variation_id and product_id = p_product_id
  ) then
    raise exception 'Variation does not belong to product.';
  end if;

  if length(trim(coalesce(p_storage_path, ''))) = 0 then
    raise exception 'Image storage path is required.';
  end if;

  if split_part(trim(p_storage_path), '/', 1) <> p_product_id::text then
    raise exception 'Image path does not belong to product.';
  end if;

  insert into public.product_images (
    product_id, variation_id, storage_path, sort_order, is_primary, alt_text
  )
  values (
    p_product_id,
    p_variation_id,
    trim(p_storage_path),
    greatest(coalesce(p_sort_order, 0), 0),
    coalesce(p_is_primary, false),
    coalesce(nullif(trim(p_alt_text), ''), 'Product image')
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function private.admin_add_product_image(uuid,uuid,text,integer,boolean,text) from public;

create or replace function public.admin_add_product_image(
  p_product_id uuid,
  p_variation_id uuid,
  p_storage_path text,
  p_sort_order integer default 0,
  p_is_primary boolean default false,
  p_alt_text text default 'Product image'
)
returns uuid
language sql
security invoker
set search_path = public
as $$
  select private.admin_add_product_image(
    p_product_id, p_variation_id, p_storage_path,
    p_sort_order, p_is_primary, p_alt_text
  );
$$;

revoke all on function public.admin_add_product_image(uuid,uuid,text,integer,boolean,text) from public;
grant execute on function public.admin_add_product_image(uuid,uuid,text,integer,boolean,text) to authenticated;

create or replace function public.admin_delete_product_image(p_image_id uuid)
returns text
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_path text;
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'Admin access required.';
  end if;

  delete from public.product_images
  where id = p_image_id
  returning storage_path into v_path;

  if v_path is null then
    raise exception 'Product image not found.';
  end if;

  return v_path;
end;
$$;

revoke all on function public.admin_delete_product_image(uuid) from public;
grant execute on function public.admin_delete_product_image(uuid) to authenticated;

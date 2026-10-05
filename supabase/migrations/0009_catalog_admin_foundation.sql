-- Rushayat V1 Phase 4L catalog administration foundation
-- Admin-only mutation RPCs keep catalog writes server-authoritative.

create schema if not exists private;

create or replace function private.admin_save_category(
  p_id uuid,
  p_name text,
  p_slug text,
  p_description text,
  p_image_url text,
  p_parent_id uuid,
  p_sort_order integer,
  p_is_active boolean
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare v_id uuid;
begin
  if not public.is_admin(auth.uid()) then raise exception 'Admin access required.'; end if;
  if length(trim(coalesce(p_name,''))) = 0 or length(trim(coalesce(p_slug,''))) = 0 then
    raise exception 'Category name and slug are required.';
  end if;
  if p_parent_id is not null and p_parent_id = p_id then raise exception 'Category cannot be its own parent.'; end if;

  if p_id is null then
    insert into categories(name,slug,description,image_url,parent_id,sort_order,is_active)
    values(trim(p_name),lower(trim(p_slug)),nullif(trim(p_description),''),nullif(trim(p_image_url),''),p_parent_id,coalesce(p_sort_order,0),coalesce(p_is_active,true))
    returning id into v_id;
  else
    update categories set name=trim(p_name),slug=lower(trim(p_slug)),description=nullif(trim(p_description),''),image_url=nullif(trim(p_image_url),''),parent_id=p_parent_id,sort_order=coalesce(p_sort_order,0),is_active=coalesce(p_is_active,true)
    where id=p_id returning id into v_id;
    if v_id is null then raise exception 'Category not found.'; end if;
  end if;
  return v_id;
end;
$$;

create or replace function public.admin_save_category(
  p_id uuid, p_name text, p_slug text, p_description text default null,
  p_image_url text default null, p_parent_id uuid default null,
  p_sort_order integer default 0, p_is_active boolean default true
)
returns uuid language sql security invoker set search_path=public as $$
  select private.admin_save_category(p_id,p_name,p_slug,p_description,p_image_url,p_parent_id,p_sort_order,p_is_active);
$$;
revoke all on function public.admin_save_category(uuid,text,text,text,text,uuid,integer,boolean) from public;
grant execute on function public.admin_save_category(uuid,text,text,text,text,uuid,integer,boolean) to authenticated;

create or replace function private.admin_save_product(
  p_id uuid, p_category_id uuid, p_name text, p_slug text, p_description text,
  p_has_variations boolean, p_base_price numeric, p_sale_price numeric,
  p_stock_quantity integer, p_low_stock_threshold integer,
  p_availability public.product_availability, p_is_archived boolean, p_is_visible boolean
)
returns uuid language plpgsql security definer set search_path=public as $$
declare v_id uuid;
begin
  if not public.is_admin(auth.uid()) then raise exception 'Admin access required.'; end if;
  if length(trim(coalesce(p_name,'')))=0 or length(trim(coalesce(p_slug,'')))=0 then raise exception 'Product name and slug are required.'; end if;
  if p_category_id is null or not exists(select 1 from categories where id=p_category_id) then raise exception 'Category not found.'; end if;
  if p_base_price < 0 or (p_sale_price is not null and p_sale_price < 0) then raise exception 'Invalid price.'; end if;
  if not p_has_variations and (p_stock_quantity is null or p_stock_quantity < 0) then raise exception 'Non-variation products require valid stock.'; end if;

  if p_id is null then
    insert into products(category_id,name,slug,description,has_variations,base_price,offer_price,stock_quantity,low_stock_threshold,availability_status,is_archived,is_visible)
    values(p_category_id,trim(p_name),lower(trim(p_slug)),coalesce(p_description,''),p_has_variations,p_base_price,p_sale_price,p_stock_quantity,p_low_stock_threshold,p_availability,coalesce(p_is_archived,false),coalesce(p_is_visible,true))
    returning id into v_id;
  else
    update products set category_id=p_category_id,name=trim(p_name),slug=lower(trim(p_slug)),description=coalesce(p_description,''),has_variations=p_has_variations,base_price=p_base_price,offer_price=p_sale_price,stock_quantity=p_stock_quantity,low_stock_threshold=p_low_stock_threshold,availability_status=p_availability,is_archived=coalesce(p_is_archived,false),is_visible=coalesce(p_is_visible,true)
    where id=p_id returning id into v_id;
    if v_id is null then raise exception 'Product not found.'; end if;
  end if;
  return v_id;
end;
$$;

create or replace function public.admin_save_product(
 p_id uuid,p_category_id uuid,p_name text,p_slug text,p_description text,
 p_has_variations boolean,p_base_price numeric,p_sale_price numeric,p_stock_quantity integer,
 p_low_stock_threshold integer,p_availability public.product_availability,
 p_is_archived boolean default false,p_is_visible boolean default true
)
returns uuid language sql security invoker set search_path=public as $$
 select private.admin_save_product(p_id,p_category_id,p_name,p_slug,p_description,p_has_variations,p_base_price,p_sale_price,p_stock_quantity,p_low_stock_threshold,p_availability,p_is_archived,p_is_visible);
$$;
revoke all on function public.admin_save_product(uuid,uuid,text,text,text,boolean,numeric,numeric,integer,integer,public.product_availability,boolean,boolean) from public;
grant execute on function public.admin_save_product(uuid,uuid,text,text,text,boolean,numeric,numeric,integer,integer,public.product_availability,boolean,boolean) to authenticated;

create or replace function private.admin_save_variation(
 p_id uuid,p_product_id uuid,p_name text,p_color text,p_size text,p_price numeric,p_offer_price numeric,
 p_description text,p_availability public.product_availability,p_stock_quantity integer,p_low_stock_threshold integer,p_is_active boolean
)
returns uuid language plpgsql security definer set search_path=public as $$
declare v_id uuid;
begin
 if not public.is_admin(auth.uid()) then raise exception 'Admin access required.'; end if;
 if p_product_id is null or not exists(select 1 from products where id=p_product_id) then raise exception 'Product not found.'; end if;
 if length(trim(coalesce(p_name,'')))=0 or p_price<0 or p_stock_quantity<0 then raise exception 'Invalid variation.'; end if;
 if p_offer_price is not null and p_offer_price<0 then raise exception 'Invalid offer price.'; end if;
 if p_id is null then
  insert into product_variations(product_id,label,color,size,price,offer_price,description,availability,stock_quantity,low_stock_threshold,is_active)
  values(p_product_id,trim(p_name),nullif(trim(p_color),''),nullif(trim(p_size),''),p_price,p_offer_price,coalesce(p_description,''),p_availability,p_stock_quantity,p_low_stock_threshold,coalesce(p_is_active,true))
  returning id into v_id;
 else
  update product_variations set product_id=p_product_id,label=trim(p_name),color=nullif(trim(p_color),''),size=nullif(trim(p_size),''),price=p_price,offer_price=p_offer_price,description=coalesce(p_description,''),availability=p_availability,stock_quantity=p_stock_quantity,low_stock_threshold=p_low_stock_threshold,is_active=coalesce(p_is_active,true)
  where id=p_id returning id into v_id;
  if v_id is null then raise exception 'Variation not found.'; end if;
 end if;
 return v_id;
end;
$$;

create or replace function public.admin_save_variation(
 p_id uuid,p_product_id uuid,p_name text,p_color text default null,p_size text default null,
 p_price numeric default 0,p_offer_price numeric default null,p_description text default null,
 p_availability public.product_availability default 'AVAILABLE',p_stock_quantity integer default 0,
 p_low_stock_threshold integer default null,p_is_active boolean default true
)
returns uuid language sql security invoker set search_path=public as $$
 select private.admin_save_variation(p_id,p_product_id,p_name,p_color,p_size,p_price,p_offer_price,p_description,p_availability,p_stock_quantity,p_low_stock_threshold,p_is_active);
$$;
revoke all on function public.admin_save_variation(uuid,uuid,text,text,text,numeric,numeric,text,public.product_availability,integer,integer,boolean) from public;
grant execute on function public.admin_save_variation(uuid,uuid,text,text,text,numeric,numeric,text,public.product_availability,integer,integer,boolean) to authenticated;

create or replace function public.admin_archive_product(p_product_id uuid)
returns boolean language plpgsql security invoker set search_path=public as $$
begin
 if not public.is_admin(auth.uid()) then raise exception 'Admin access required.'; end if;
 update products set is_archived=true,is_visible=false where id=p_product_id;
 if not found then raise exception 'Product not found.'; end if;
 return true;
end;
$$;
revoke all on function public.admin_archive_product(uuid) from public;
grant execute on function public.admin_archive_product(uuid) to authenticated;

revoke insert,update,delete on public.products, public.categories, public.product_variations, public.product_images from authenticated;

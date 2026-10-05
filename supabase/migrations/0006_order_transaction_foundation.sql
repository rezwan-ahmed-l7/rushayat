-- Rushayat V1 order transaction + atomic stock finalization
-- Code-first migration. Apply only after the existing 0001-0005 migrations.
-- Delivery amounts are intentionally configuration-backed; no business amount is invented here.

create table if not exists public.delivery_charge_settings (
  id boolean primary key default true check (id = true),
  inside_dhaka_charge numeric(12,2),
  outside_dhaka_charge numeric(12,2),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.admin_users(id) on delete set null,
  constraint delivery_charges_nonnegative check (
    (inside_dhaka_charge is null or inside_dhaka_charge >= 0)
    and (outside_dhaka_charge is null or outside_dhaka_charge >= 0)
  )
);

alter table public.delivery_charge_settings enable row level security;

drop policy if exists delivery_charge_settings_admin on public.delivery_charge_settings;
create policy delivery_charge_settings_admin
on public.delivery_charge_settings
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

insert into public.delivery_charge_settings (id)
values (true)
on conflict (id) do nothing;

create sequence if not exists public.order_number_seq;

-- Internal order functions live in a non-exposed schema.
create schema if not exists private;


-- Creates an immutable order snapshot from the customer's active cart.
-- It deliberately does NOT reserve or deduct stock.
create or replace function private.create_order_from_cart(
  p_order_context_id uuid,
  p_delivery_area text,
  p_payment_plan text,
  p_no_return_acknowledged boolean,
  p_address jsonb
)
returns table(order_id uuid, order_number text, final_amount numeric)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_customer_id uuid := auth.uid();
  v_cart_id uuid;
  v_order_id uuid;
  v_order_number text;
  v_subtotal numeric(12,2) := 0;
  v_delivery numeric(12,2);
  v_discount numeric(12,2) := 0;
  v_final numeric(12,2);
  v_product record;
  v_variation record;
  v_item record;
  v_unit_price numeric(12,2);
  v_address jsonb;
begin
  if v_customer_id is null then
    raise exception 'Authentication required.';
  end if;

  if not exists (
    select 1 from public.customer_profiles cp where cp.id = v_customer_id
  ) then
    raise exception 'Customer profile not found.';
  end if;

  if jsonb_typeof(p_address) <> 'object' then raise exception 'Address is required.'; end if;
  v_address := p_address;

  if not p_no_return_acknowledged then
    raise exception 'Non-returnable order acknowledgement is required.';
  end if;

  if p_delivery_area not in ('INSIDE_DHAKA','OUTSIDE_DHAKA') then
    raise exception 'Invalid delivery area.';
  end if;

  if p_payment_plan not in (
    'BKASH_FULL',
    'COD_FULL',
    'BKASH_DELIVERY_PLUS_COD_REMAINDER'
  ) then
    raise exception 'Invalid payment plan.';
  end if;

  if p_delivery_area = 'INSIDE_DHAKA'
     and p_payment_plan = 'BKASH_DELIVERY_PLUS_COD_REMAINDER' then
    raise exception 'Split payment is available only outside Dhaka.';
  end if;

  if p_delivery_area = 'OUTSIDE_DHAKA'
     and p_payment_plan = 'COD_FULL' then
    raise exception 'Outside-Dhaka orders require full bKash or delivery advance by bKash with product remainder COD.';
  end if;

  select
    case
      when p_delivery_area = 'INSIDE_DHAKA' then inside_dhaka_charge
      else outside_dhaka_charge
    end
  into v_delivery
  from public.delivery_charge_settings
  where id = true;

  if v_delivery is null then
    raise exception 'Delivery charge is not configured.';
  end if;

  if not exists (
    select 1
    from public.order_contexts oc
    join public.conversations c on c.id = oc.conversation_id
    where oc.id = p_order_context_id
      and oc.status = 'ACTIVE'
      and c.customer_id = v_customer_id
      and c.is_active = true
  ) then
    raise exception 'Active purchase context not found.';
  end if;

  -- Serialize conversion of this customer's active cart.
  select id
  into v_cart_id
  from public.carts
  where customer_id = v_customer_id
    and status = 'ACTIVE'
  for update;

  if v_cart_id is null then
    raise exception 'Active cart not found.';
  end if;

  if not exists (select 1 from public.cart_items where cart_id = v_cart_id) then
    raise exception 'Cart is empty.';
  end if;

  v_order_id := gen_random_uuid();
  v_order_number := 'RSH-' || lpad(nextval('public.order_number_seq')::text, 6, '0');

  insert into public.orders (
    id, order_number, customer_id, order_context_id, status,
    subtotal, discount_amount, delivery_charge, final_amount,
    no_return_acknowledged_at
  )
  values (
    v_order_id, v_order_number, v_customer_id, p_order_context_id,
    'PAYMENT_PENDING', 0, 0, v_delivery, v_delivery,
    now()
  );

  for v_item in
    select ci.id, ci.product_id, ci.variation_id, ci.quantity
    from public.cart_items ci
    where ci.cart_id = v_cart_id
    order by ci.created_at, ci.id
  loop
    select p.id, p.name, p.has_variations, p.availability_status,
           p.base_price, p.offer_price
    into v_product
    from public.products p
    where p.id = v_item.product_id;

    if not found or v_product.availability_status <> 'AVAILABLE' then
      raise exception 'Product is unavailable.';
    end if;

    if v_product.has_variations then
      if v_item.variation_id is null then
        raise exception 'A variation is required.';
      end if;

      select pv.id, pv.product_id, pv.name, pv.availability,
             pv.price, pv.offer_price
      into v_variation
      from public.product_variations pv
      where pv.id = v_item.variation_id
        and pv.product_id = v_item.product_id
        and pv.is_active = true;

      if not found or v_variation.availability <> 'AVAILABLE' then
        raise exception 'Product variation is unavailable.';
      end if;

      v_unit_price := coalesce(v_variation.offer_price, v_variation.price);

      insert into public.order_items (
        order_id, product_id, variation_id,
        product_name_snapshot, variation_name_snapshot,
        unit_price, quantity, discount_amount, line_total
      )
      values (
        v_order_id, v_item.product_id, v_item.variation_id,
        v_product.name, v_variation.name,
        v_unit_price, v_item.quantity, 0, v_unit_price * v_item.quantity
      );
    else
      if v_item.variation_id is not null then
        raise exception 'This product does not use variations.';
      end if;

      v_unit_price := coalesce(v_product.offer_price, v_product.base_price);

      insert into public.order_items (
        order_id, product_id, variation_id,
        product_name_snapshot, variation_name_snapshot,
        unit_price, quantity, discount_amount, line_total
      )
      values (
        v_order_id, v_item.product_id, null,
        v_product.name, null,
        v_unit_price, v_item.quantity, 0, v_unit_price * v_item.quantity
      );
    end if;

    v_subtotal := v_subtotal + v_unit_price * v_item.quantity;
  end loop;

  v_final := v_subtotal - v_discount + v_delivery;

  update public.orders
  set subtotal = v_subtotal,
      discount_amount = v_discount,
      final_amount = v_final
  where id = v_order_id;

  if p_payment_plan = 'COD_FULL' then
    insert into public.payments (
      order_id, payment_method, payment_purpose,
      payment_status, expected_amount
    )
    values (
      v_order_id, 'COD', 'FULL_ORDER',
      'PENDING', v_final
    );
  elsif p_payment_plan = 'BKASH_FULL' then
    insert into public.payments (
      order_id, payment_method, payment_purpose,
      payment_status, expected_amount
    )
    values (
      v_order_id, 'BKASH', 'FULL_ORDER',
      'PENDING', v_final
    );
  else
    insert into public.payments (
      order_id, payment_method, payment_purpose,
      payment_status, expected_amount
    )
    values (
      v_order_id, 'BKASH', 'DELIVERY_ADVANCE',
      'PENDING', v_delivery
    );

    insert into public.payments (
      order_id, payment_method, payment_purpose,
      payment_status, expected_amount
    )
    values (
      v_order_id, 'COD', 'PRODUCT_COD_REMAINDER',
      'PENDING', v_subtotal - v_discount
    );
  end if;

  insert into public.delivery_addresses (
    order_id, recipient_name, phone, division, district, area, full_address, landmark
  )
  values (
    v_order_id,
    trim(coalesce(p_address->>'recipient_name','')),
    trim(coalesce(p_address->>'phone','')),
    trim(coalesce(p_address->>'division','')),
    trim(coalesce(p_address->>'district','')),
    trim(coalesce(p_address->>'area','')),
    trim(coalesce(p_address->>'full_address','')),
    nullif(trim(coalesce(p_address->>'landmark','')), '')
  );

  if exists (
    select 1 from public.delivery_addresses da
    where da.order_id = v_order_id
      and (da.recipient_name = '' or da.phone = '' or da.division = '' or da.district = '' or da.area = '' or da.full_address = '')
  ) then
    raise exception 'Complete delivery address is required.';
  end if;

  update public.order_contexts
  set status = 'FINALIZED',
      closed_at = now()
  where id = p_order_context_id;

  update public.carts
  set status = 'CONVERTED'
  where id = v_cart_id;

  return query select v_order_id, v_order_number, v_final;
end;
$$;

revoke all on function private.create_order_from_cart(uuid,text,text,boolean,jsonb) from public;
grant execute on function private.create_order_from_cart(uuid,text,text,boolean,jsonb) to authenticated;

create or replace function public.create_order_from_cart(
  p_order_context_id uuid, p_delivery_area text, p_payment_plan text,
  p_no_return_acknowledged boolean, p_address jsonb
)
returns table(order_id uuid, order_number text, final_amount numeric)
language sql security invoker set search_path = public
as $$
  select * from private.create_order_from_cart(
    p_order_context_id, p_delivery_area, p_payment_plan,
    p_no_return_acknowledged, p_address
  );
$$;

revoke all on function public.create_order_from_cart(uuid,text,text,boolean,jsonb) from public;
grant execute on function public.create_order_from_cart(uuid,text,text,boolean,jsonb) to authenticated;

-- Finalizes an order and deducts stock atomically.
-- Every stock UPDATE includes the quantity predicate; concurrent buyers cannot oversell.
create or replace function private.finalize_order(
  p_order_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_customer_id uuid := auth.uid();
  v_order record;
  v_item record;
  v_updated integer;
  v_requires_bkash boolean := false;
begin
  if v_customer_id is null then
    raise exception 'Authentication required.';
  end if;

  select *
  into v_order
  from public.orders
  where id = p_order_id
    and customer_id = v_customer_id
  for update;

  if not found then
    raise exception 'Order not found.';
  end if;

  if v_order.status <> 'PAYMENT_PENDING' then
    return true;
  end if;

  -- COD can finalize immediately. A bKash order requires at least one
  -- verified bKash payment and must have no unresolved submitted/pending
  -- bKash attempt. Rejected attempts do not block a later retry.
  if exists (
    select 1
    from public.payments p
    where p.order_id = p_order_id
      and p.payment_method = 'BKASH'
  ) then
    if exists (
      select 1
      from public.payments p
      where p.order_id = p_order_id
        and p.payment_method = 'BKASH'
        and p.payment_status in ('PENDING','SUBMITTED')
    ) then
      v_requires_bkash := true;
    end if;

    if not exists (
      select 1
      from public.payments p
      where p.order_id = p_order_id
        and p.payment_method = 'BKASH'
        and p.payment_status = 'VERIFIED'
    ) then
      v_requires_bkash := true;
    end if;
  end if;

  if v_requires_bkash then
    raise exception 'Required bKash payment has not been verified.';
  end if;

  -- Lock and decrement every stock-bearing row through an atomic predicate.
  for v_item in
    select oi.product_id, oi.variation_id, oi.quantity
    from public.order_items oi
    where oi.order_id = p_order_id
    order by oi.id
  loop
    if v_item.variation_id is not null then
      update public.product_variations
      set stock_quantity = stock_quantity - v_item.quantity
      where id = v_item.variation_id
        and stock_quantity >= v_item.quantity
        and is_active = true;

      get diagnostics v_updated = row_count;
    else
      update public.products
      set stock_quantity = stock_quantity - v_item.quantity
      where id = v_item.product_id
        and stock_quantity >= v_item.quantity
        and availability_status = 'AVAILABLE'
        and has_variations = false;

      get diagnostics v_updated = row_count;
    end if;

    if v_updated <> 1 then
      raise exception 'Insufficient stock for order item.';
    end if;
  end loop;

  update public.orders
  set status = 'PROCESSING',
      confirmed_at = now(),
      paid_at = case
        when not exists (
          select 1 from public.payments p
          where p.order_id = p_order_id
            and p.payment_method = 'COD'
            and p.payment_status = 'PENDING'
        ) then now()
        else paid_at
      end
  where id = p_order_id;

  return true;
end;
$$;

revoke all on function private.finalize_order(uuid) from public;
grant execute on function private.finalize_order(uuid) to authenticated;

create or replace function public.finalize_order(p_order_id uuid)
returns boolean
language sql security invoker set search_path = public
as $
  select private.finalize_order(p_order_id);
$;

revoke all on function public.finalize_order(uuid) from public;
grant execute on function public.finalize_order(uuid) to authenticated;

comment on function private.finalize_order(uuid) is
'Atomic order finalization. Stock is decremented with quantity predicates so concurrent orders cannot oversell.';

create index if not exists payments_order_method_status_idx
on public.payments(order_id, payment_method, payment_status);

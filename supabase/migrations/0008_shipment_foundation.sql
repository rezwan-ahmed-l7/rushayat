-- Rushayat V1 Phase 4J manual shipment / CarryBee foundation
-- Code-first migration. No CarryBee API is introduced.

drop policy if exists shipments_admin on public.shipments;
create policy shipments_admin_select
on public.shipments for select to authenticated
using (public.is_admin());

create or replace function private.create_shipment(
  p_order_id uuid,
  p_courier text,
  p_consignment_id text,
  p_delivery_charge numeric
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_status public.shipment_status;
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'Admin access required.';
  end if;

  if p_order_id is null then raise exception 'Order ID is required.'; end if;
  if length(trim(coalesce(p_courier,''))) = 0 then raise exception 'Courier is required.'; end if;
  if p_delivery_charge is null or p_delivery_charge < 0 then raise exception 'Invalid delivery charge.'; end if;

  if not exists (
    select 1 from public.orders
    where id = p_order_id
  ) then
    raise exception 'Order not found.';
  end if;

  if exists (select 1 from public.shipments where order_id = p_order_id) then
    raise exception 'Shipment already exists for this order.';
  end if;

  v_status := 'NOT_SHIPPED';

  insert into public.shipments (
    order_id, courier, consignment_id, delivery_charge, shipment_status
  )
  values (
    p_order_id,
    trim(p_courier),
    nullif(trim(coalesce(p_consignment_id,'')), ''),
    p_delivery_charge,
    v_status
  )
  returning id into v_id;

  insert into public.audit_logs (
    admin_id, action, entity_type, entity_id, old_value, new_value
  )
  values (
    auth.uid(), 'SHIPMENT_CREATED', 'shipment', v_id, null,
    jsonb_build_object(
      'order_id', p_order_id,
      'courier', trim(p_courier),
      'consignment_id', nullif(trim(coalesce(p_consignment_id,'')), ''),
      'delivery_charge', p_delivery_charge,
      'shipment_status', v_status
    )
  );

  return v_id;
end;
$$;

revoke all on function private.create_shipment(uuid,text,text,numeric) from public;

create or replace function public.create_shipment(
  p_order_id uuid,
  p_courier text default 'CarryBee',
  p_consignment_id text default null,
  p_delivery_charge numeric default null
)
returns uuid
language sql
security invoker
set search_path = public
as $$
  select private.create_shipment(p_order_id,p_courier,p_consignment_id,p_delivery_charge);
$$;

revoke all on function public.create_shipment(uuid,text,text,numeric) from public;
grant execute on function public.create_shipment(uuid,text,text,numeric) to authenticated;

create or replace function private.update_shipment(
  p_shipment_id uuid,
  p_courier text,
  p_consignment_id text,
  p_shipment_status public.shipment_status
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_old public.shipments%rowtype;
  v_now timestamptz := now();
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'Admin access required.';
  end if;

  if p_shipment_id is null then raise exception 'Shipment ID is required.'; end if;
  if length(trim(coalesce(p_courier,''))) = 0 then raise exception 'Courier is required.'; end if;

  select * into v_old
  from public.shipments
  where id = p_shipment_id
  for update;

  if not found then raise exception 'Shipment not found.'; end if;

  if p_shipment_status = v_old.shipment_status then
    null;
  elsif v_old.shipment_status = 'NOT_SHIPPED' and p_shipment_status = 'SHIPPED' then
    null;
  elsif v_old.shipment_status = 'SHIPPED' and p_shipment_status = 'OUT_FOR_DELIVERY' then
    null;
  elsif v_old.shipment_status = 'OUT_FOR_DELIVERY' and p_shipment_status = 'DELIVERED' then
    null;
  elsif v_old.shipment_status = 'SHIPPED' and p_shipment_status = 'FAILED' then
    null;
  elsif v_old.shipment_status = 'OUT_FOR_DELIVERY' and p_shipment_status = 'FAILED' then
    null;
  elsif v_old.shipment_status = 'FAILED' and p_shipment_status = 'RETURNED' then
    null;
  else
    raise exception 'Invalid shipment status transition.';
  end if;

  update public.shipments
  set courier = trim(p_courier),
      consignment_id = nullif(trim(coalesce(p_consignment_id,'')), ''),
      shipment_status = p_shipment_status,
      shipped_at = case
        when p_shipment_status = 'SHIPPED' and shipped_at is null then v_now
        else shipped_at
      end,
      delivered_at = case
        when p_shipment_status = 'DELIVERED' and delivered_at is null then v_now
        else delivered_at
      end,
      updated_at = v_now
  where id = p_shipment_id;

  insert into public.audit_logs (
    admin_id, action, entity_type, entity_id, old_value, new_value
  )
  values (
    auth.uid(), 'SHIPMENT_UPDATED', 'shipment', p_shipment_id,
    jsonb_build_object(
      'courier', v_old.courier,
      'consignment_id', v_old.consignment_id,
      'shipment_status', v_old.shipment_status,
      'shipped_at', v_old.shipped_at,
      'delivered_at', v_old.delivered_at
    ),
    jsonb_build_object(
      'courier', trim(p_courier),
      'consignment_id', nullif(trim(coalesce(p_consignment_id,'')), ''),
      'shipment_status', p_shipment_status
    )
  );

  return true;
end;
$$;

revoke all on function private.update_shipment(uuid,text,text,public.shipment_status) from public;

create or replace function public.update_shipment(
  p_shipment_id uuid,
  p_courier text,
  p_consignment_id text,
  p_shipment_status public.shipment_status
)
returns boolean
language sql
security invoker
set search_path = public
as $$
  select private.update_shipment(
    p_shipment_id,p_courier,p_consignment_id,p_shipment_status
  );
$$;

revoke all on function public.update_shipment(uuid,text,text,public.shipment_status) from public;
grant execute on function public.update_shipment(uuid,text,text,public.shipment_status) to authenticated;

-- A shipment cannot be customer-created or customer-updated through the Data API.
revoke insert, update, delete on public.shipments from authenticated;

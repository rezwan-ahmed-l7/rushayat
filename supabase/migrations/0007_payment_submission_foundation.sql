create or replace function private.get_delivery_charge(p_delivery_area text)
returns numeric
language plpgsql
security definer
set search_path = public
as $$
declare
  v_charge numeric(12,2);
begin
  if auth.uid() is null then
    raise exception 'Authentication required.';
  end if;

  if p_delivery_area not in ('INSIDE_DHAKA','OUTSIDE_DHAKA') then
    raise exception 'Invalid delivery area.';
  end if;

  select case
    when p_delivery_area = 'INSIDE_DHAKA' then inside_dhaka_charge
    else outside_dhaka_charge
  end
  into v_charge
  from public.delivery_charge_settings
  where id = true;

  if v_charge is null then
    raise exception 'Delivery charge is not configured.';
  end if;

  return v_charge;
end;
$$;

revoke all on function private.get_delivery_charge(text) from public;

create or replace function public.get_delivery_charge(p_delivery_area text)
returns numeric
language sql
security invoker
set search_path = public
as $$
  select private.get_delivery_charge(p_delivery_area);
$$;

revoke all on function public.get_delivery_charge(text) from public;
grant execute on function public.get_delivery_charge(text) to authenticated;

-- Rushayat V1 Phase 4I payment submission and verification foundation
-- Code-first migration. Live Supabase verification is intentionally deferred.

-- Customers may read only their own payment history.
drop policy if exists payments_customer_select on public.payments;
create policy payments_customer_select
on public.payments for select to authenticated
using (
  exists (
    select 1
    from public.orders o
    where o.id = payments.order_id
      and o.customer_id = auth.uid()
  )
);

-- Customers may read only proofs belonging to their own orders.
drop policy if exists proofs_customer_select on public.payment_proofs;
create policy proofs_customer_select
on public.payment_proofs for select to authenticated
using (
  exists (
    select 1
    from public.payments p
    join public.orders o on o.id = p.order_id
    where p.id = payment_proofs.payment_id
      and o.customer_id = auth.uid()
      and payment_proofs.deleted_at is null
  )
);

create index if not exists payment_proofs_payment_idx
on public.payment_proofs(payment_id, uploaded_at desc);

create schema if not exists private;

-- Customer submission is server-authoritative:
-- expected amount, payment method, order ownership and attempt number
-- are derived from the database, never from client input.
create or replace function private.submit_bkash_payment(
  p_payment_id uuid,
  p_paid_amount numeric,
  p_transaction_id text,
  p_sender_bkash_number text,
  p_proof_id uuid,
  p_storage_path text,
  p_file_name text,
  p_mime_type text,
  p_file_size bigint
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_customer_id uuid := auth.uid();
  v_payment record;
  v_new_payment_id uuid;
  v_attempt integer;
begin
  if v_customer_id is null then
    raise exception 'Authentication required.';
  end if;

  if p_paid_amount is null or p_paid_amount <= 0 then
    raise exception 'Paid amount must be greater than zero.';
  end if;

  if length(trim(coalesce(p_transaction_id,''))) < 3 then
    raise exception 'Transaction ID is required.';
  end if;

  if length(trim(coalesce(p_sender_bkash_number,''))) < 8 then
    raise exception 'Sender bKash number is required.';
  end if;

  if p_proof_id is null or p_storage_path is null then
    raise exception 'Payment proof is required.';
  end if;

  if p_mime_type not in ('image/jpeg','image/png','image/webp') then
    raise exception 'Invalid payment proof type.';
  end if;

  if p_file_size is null or p_file_size <= 0 or p_file_size > 5242880 then
    raise exception 'Invalid payment proof size.';
  end if;

  select p.*
  into v_payment
  from public.payments p
  join public.orders o on o.id = p.order_id
  where p.id = p_payment_id
    and o.customer_id = v_customer_id
  for update;

  if not found then
    raise exception 'Payment not found.';
  end if;

  if v_payment.payment_method <> 'BKASH' then
    raise exception 'This payment does not accept bKash submission.';
  end if;

  if v_payment.payment_status = 'VERIFIED' then
    raise exception 'Payment is already verified.';
  end if;

  if v_payment.payment_status not in ('PENDING','REJECTED') then
    raise exception 'Payment cannot be submitted in its current state.';
  end if;

  if p_paid_amount <> v_payment.expected_amount then
    raise exception 'Paid amount must exactly match the required amount.';
  end if;

  if position(v_payment.id::text || '/' || p_proof_id::text || '/' in p_storage_path) <> 1
     and position(v_payment.id::text || '/' || p_proof_id::text || '.' in p_storage_path) <> 1 then
    raise exception 'Payment proof path does not match the payment.';
  end if;

  if v_payment.payment_status = 'REJECTED' then
    select coalesce(max(attempt_number), 0) + 1
    into v_attempt
    from public.payments
    where order_id = v_payment.order_id
      and payment_purpose = v_payment.payment_purpose;

    insert into public.payments (
      order_id, payment_method, payment_purpose, payment_status,
      expected_amount, paid_amount, transaction_id, sender_bkash_number,
      attempt_number, supersedes_payment_id
    )
    values (
      v_payment.order_id, 'BKASH', v_payment.payment_purpose, 'SUBMITTED',
      v_payment.expected_amount, p_paid_amount, trim(p_transaction_id),
      trim(p_sender_bkash_number), v_attempt, v_payment.id
    )
    returning id into v_new_payment_id;
  else
    update public.payments
    set payment_status = 'SUBMITTED',
        paid_amount = p_paid_amount,
        transaction_id = trim(p_transaction_id),
        sender_bkash_number = trim(p_sender_bkash_number),
        rejection_reason = null,
        updated_at = now()
    where id = v_payment.id
    returning id into v_new_payment_id;
  end if;

  insert into public.payment_proofs (
    id, payment_id, image_url, storage_path, file_name, mime_type, file_size
  )
  values (
    p_proof_id, v_new_payment_id, p_storage_path, p_storage_path,
    trim(p_file_name), p_mime_type, p_file_size
  );

  return v_new_payment_id;
end;
$$;

revoke all on function private.submit_bkash_payment(
  uuid,numeric,text,text,uuid,text,text,text,bigint
) from public;

create or replace function public.submit_bkash_payment(
  p_payment_id uuid,
  p_paid_amount numeric,
  p_transaction_id text,
  p_sender_bkash_number text,
  p_proof_id uuid,
  p_storage_path text,
  p_file_name text,
  p_mime_type text,
  p_file_size bigint
)
returns uuid
language sql
security invoker
set search_path = public
as $$
  select private.submit_bkash_payment(
    p_payment_id, p_paid_amount, p_transaction_id, p_sender_bkash_number,
    p_proof_id, p_storage_path, p_file_name, p_mime_type, p_file_size
  );
$$;

revoke all on function public.submit_bkash_payment(
  uuid,numeric,text,text,uuid,text,text,text,bigint
) from public;
grant execute on function public.submit_bkash_payment(
  uuid,numeric,text,text,uuid,text,text,text,bigint
) to authenticated;

-- Admin verification is isolated from customer submission.
create or replace function private.verify_bkash_payment(p_payment_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_payment record;
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'Admin access required.';
  end if;

  select *
  into v_payment
  from public.payments
  where id = p_payment_id
  for update;

  if not found or v_payment.payment_method <> 'BKASH' then
    raise exception 'bKash payment not found.';
  end if;

  if v_payment.payment_status <> 'SUBMITTED' then
    raise exception 'Only submitted bKash payments can be verified.';
  end if;

  if v_payment.paid_amount <> v_payment.expected_amount
     or v_payment.transaction_id is null
     or v_payment.sender_bkash_number is null then
    raise exception 'Payment submission is incomplete.';
  end if;

  update public.payments
  set payment_status = 'VERIFIED',
      verified_by = auth.uid(),
      verified_at = now(),
      updated_at = now()
  where id = p_payment_id;

  return true;
end;
$$;

revoke all on function private.verify_bkash_payment(uuid) from public;

create or replace function public.verify_bkash_payment(p_payment_id uuid)
returns boolean
language sql
security invoker
set search_path = public
as $$
  select private.verify_bkash_payment(p_payment_id);
$$;

revoke all on function public.verify_bkash_payment(uuid) from public;
grant execute on function public.verify_bkash_payment(uuid) to authenticated;

create or replace function private.reject_bkash_payment(
  p_payment_id uuid,
  p_reason text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'Admin access required.';
  end if;

  if length(trim(coalesce(p_reason,''))) < 3 then
    raise exception 'A rejection reason is required.';
  end if;

  update public.payments
  set payment_status = 'REJECTED',
      rejection_reason = trim(p_reason),
      verified_by = null,
      verified_at = null,
      updated_at = now()
  where id = p_payment_id
    and payment_method = 'BKASH'
    and payment_status = 'SUBMITTED';

  if not found then
    raise exception 'Only submitted bKash payments can be rejected.';
  end if;

  return true;
end;
$$;

revoke all on function private.reject_bkash_payment(uuid,text) from public;

create or replace function public.reject_bkash_payment(
  p_payment_id uuid,
  p_reason text
)
returns boolean
language sql
security invoker
set search_path = public
as $$
  select private.reject_bkash_payment(p_payment_id, p_reason);
$$;

revoke all on function public.reject_bkash_payment(uuid,text) from public;
grant execute on function public.reject_bkash_payment(uuid,text) to authenticated;

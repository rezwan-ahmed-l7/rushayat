-- Rushayat V1 security hardening and realtime configuration

create policy payment_proof_storage_customer_read
on storage.objects for select to authenticated
using (
  bucket_id='payment-proofs'
  and exists (
    select 1
    from public.payment_proofs pp
    join public.payments p on p.id=pp.payment_id
    join public.orders o on o.id=p.order_id
    join public.customer_profiles cp on cp.id=o.customer_id
    where cp.auth_user_id=auth.uid()
      and pp.image_url=name
  )
);

create policy payment_proof_storage_customer_insert
on storage.objects for insert to authenticated
with check (
  bucket_id='payment-proofs'
  and exists (
    select 1
    from public.payments p
    join public.orders o on o.id=p.order_id
    join public.customer_profiles cp on cp.id=o.customer_id
    where cp.auth_user_id=auth.uid()
      and split_part(name,'/',1)=p.id::text
  )
);

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.conversations;

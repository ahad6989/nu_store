alter table public.payments add column if not exists proof_path text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-proofs', 'payment-proofs', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "customers upload pending payment proofs" on storage.objects;
create policy "customers upload pending payment proofs"
on storage.objects for insert to anon, authenticated
with check (
  bucket_id = 'payment-proofs'
  and (storage.foldername(name))[1] = 'pending'
);

drop policy if exists "admins read payment proofs" on storage.objects;
create policy "admins read payment proofs"
on storage.objects for select to authenticated
using (bucket_id = 'payment-proofs' and (select public.is_admin()));

drop policy if exists "admins delete payment proofs" on storage.objects;
create policy "admins delete payment proofs"
on storage.objects for delete to authenticated
using (bucket_id = 'payment-proofs' and (select public.is_admin()));

create or replace function public.create_order_with_payment_proof(
  p_customer jsonb,
  p_items jsonb,
  p_source text,
  p_payment_method text,
  p_payment_proof_path text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_result jsonb;
  v_order_id uuid;
begin
  if p_source = 'website'
    and p_payment_method in ('bank_transfer', 'jazzcash', 'easypaisa')
    and p_payment_proof_path is null then
    raise exception 'Upload a payment screenshot before placing this order.' using errcode = '22023';
  end if;

  if p_payment_proof_path is not null then
    if p_source <> 'website' or p_payment_method not in ('bank_transfer', 'jazzcash', 'easypaisa') then
      raise exception 'Payment screenshots are only accepted for website transfer orders.' using errcode = '22023';
    end if;
    if p_payment_proof_path !~ '^pending/[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$' then
      raise exception 'Invalid payment screenshot path.' using errcode = '22023';
    end if;
    if not exists (
      select 1 from storage.objects
      where bucket_id = 'payment-proofs' and name = p_payment_proof_path
    ) then
      raise exception 'Payment screenshot upload was not found.' using errcode = '22023';
    end if;
  end if;

  v_result := public.create_order(p_customer, p_items, p_source, p_payment_method);

  if p_payment_proof_path is not null then
    select id into v_order_id
    from public.orders
    where order_number = v_result->>'orderNumber';
    update public.payments set proof_path = p_payment_proof_path where order_id = v_order_id;
    if not found then
      raise exception 'Payment record was not found for the order.' using errcode = 'P0002';
    end if;
  end if;

  return v_result;
end;
$$;

revoke all on function public.create_order_with_payment_proof(jsonb, jsonb, text, text, text) from public;
grant execute on function public.create_order_with_payment_proof(jsonb, jsonb, text, text, text) to anon, authenticated;

revoke all on function public.create_order(jsonb, jsonb, text, text) from public, anon, authenticated;
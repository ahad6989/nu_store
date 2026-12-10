create sequence if not exists public.orders_display_id_seq start with 1;

alter table public.orders add column if not exists display_id bigint;

with numbered_orders as (
  select id, row_number() over (order by created_at asc, id asc) as assigned_id
  from public.orders
  where display_id is null
)
update public.orders as orders
set display_id = numbered_orders.assigned_id
from numbered_orders
where orders.id = numbered_orders.id;

select setval(
  'public.orders_display_id_seq',
  greatest(coalesce(max(display_id), 0) + 1, 1),
  false
)
from public.orders;

alter table public.orders
  alter column display_id set default nextval('public.orders_display_id_seq');
alter table public.orders alter column display_id set not null;
alter sequence public.orders_display_id_seq owned by public.orders.display_id;

create unique index if not exists orders_display_id_unique_idx on public.orders (display_id);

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
  v_display_id bigint;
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

  select id, display_id into v_order_id, v_display_id
  from public.orders
  where order_number = v_result->>'orderNumber';
  if not found then
    raise exception 'New order record could not be loaded.' using errcode = 'P0002';
  end if;

  if p_payment_proof_path is not null then
    update public.payments set proof_path = p_payment_proof_path where order_id = v_order_id;
    if not found then
      raise exception 'Payment record was not found for the order.' using errcode = 'P0002';
    end if;
  end if;

  return v_result || jsonb_build_object('displayId', v_display_id);
end;
$$;

revoke all on function public.create_order_with_payment_proof(jsonb, jsonb, text, text, text) from public;
grant execute on function public.create_order_with_payment_proof(jsonb, jsonb, text, text, text) to anon, authenticated;
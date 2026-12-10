create table if not exists public.delivery_areas (
  id uuid primary key default gen_random_uuid(),
  city text not null check (city in ('Islamabad', 'Rawalpindi')),
  name text not null,
  distance_km numeric(8, 2) not null check (distance_km >= 0),
  is_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (city, name)
);

create table if not exists public.delivery_settings (
  singleton boolean primary key default true check (singleton),
  base_fee numeric(12, 2) check (base_fee is null or base_fee >= 0),
  rate_per_km numeric(12, 2) check (rate_per_km is null or rate_per_km >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.payment_method_settings (
  method text primary key check (method in ('bank_transfer', 'jazzcash', 'easypaisa')),
  is_enabled boolean not null default false,
  account_title text not null default '',
  account_number text,
  iban text,
  instructions text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.delivery_settings (singleton, base_fee, rate_per_km)
values (true, null, null)
on conflict (singleton) do nothing;

insert into public.payment_method_settings (method, is_enabled, account_title, account_number, iban, instructions)
values
  ('bank_transfer', false, '', null, null, ''),
  ('jazzcash', false, '', null, null, ''),
  ('easypaisa', false, '', null, null, '')
on conflict (method) do nothing;

do $$
begin
  alter table public.payment_method_settings
    add constraint payment_method_settings_enabled_details
    check (
      not is_enabled
      or (
        btrim(account_title) <> ''
        and (coalesce(btrim(account_number), '') <> '' or coalesce(btrim(iban), '') <> '')
        and btrim(instructions) <> ''
      )
    );
exception
  when duplicate_object then null;
end;
$$;

alter table public.orders add column if not exists subtotal numeric(12, 2);
alter table public.orders add column if not exists delivery_fee numeric(12, 2) not null default 0;
alter table public.orders add column if not exists delivery_area_id uuid;
alter table public.orders add column if not exists delivery_area_name text not null default '';
alter table public.orders add column if not exists delivery_distance_km numeric(8, 2) not null default 0;

update public.orders set subtotal = total where subtotal is null;
alter table public.orders alter column subtotal set default 0;
alter table public.orders alter column subtotal set not null;

do $$
begin
  alter table public.orders
    add constraint orders_delivery_area_id_fkey
    foreign key (delivery_area_id) references public.delivery_areas (id) on delete set null;
exception
  when duplicate_object then null;
end;
$$;

do $$
begin
  alter table public.orders
    add constraint orders_delivery_amounts_nonnegative
    check (subtotal >= 0 and delivery_fee >= 0 and delivery_distance_km >= 0);
exception
  when duplicate_object then null;
end;
$$;

alter table public.delivery_areas enable row level security;
alter table public.delivery_settings enable row level security;
alter table public.payment_method_settings enable row level security;

drop policy if exists "read enabled delivery areas or admin areas" on public.delivery_areas;
create policy "read enabled delivery areas or admin areas"
on public.delivery_areas for select to anon, authenticated
using (is_enabled or (select public.is_admin()));

drop policy if exists "admins insert delivery areas" on public.delivery_areas;
create policy "admins insert delivery areas"
on public.delivery_areas for insert to authenticated
with check ((select public.is_admin()));

drop policy if exists "admins update delivery areas" on public.delivery_areas;
create policy "admins update delivery areas"
on public.delivery_areas for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "admins delete delivery areas" on public.delivery_areas;
create policy "admins delete delivery areas"
on public.delivery_areas for delete to authenticated
using ((select public.is_admin()));

drop policy if exists "public may read delivery rates" on public.delivery_settings;
create policy "public may read delivery rates"
on public.delivery_settings for select to anon, authenticated
using (true);

drop policy if exists "admins update delivery rates" on public.delivery_settings;
create policy "admins update delivery rates"
on public.delivery_settings for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "read enabled payment methods or admin settings" on public.payment_method_settings;
create policy "read enabled payment methods or admin settings"
on public.payment_method_settings for select to anon, authenticated
using (is_enabled or (select public.is_admin()));

drop policy if exists "admins update payment method settings" on public.payment_method_settings;
create policy "admins update payment method settings"
on public.payment_method_settings for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

revoke all on public.delivery_areas, public.delivery_settings, public.payment_method_settings from anon, authenticated;
grant select on public.delivery_areas, public.delivery_settings, public.payment_method_settings to anon, authenticated;
grant insert, update, delete on public.delivery_areas to authenticated;
grant update on public.delivery_settings, public.payment_method_settings to authenticated;

drop trigger if exists delivery_areas_set_updated_at on public.delivery_areas;
create trigger delivery_areas_set_updated_at
before update on public.delivery_areas
for each row execute function public.set_updated_at();

drop trigger if exists delivery_settings_set_updated_at on public.delivery_settings;
create trigger delivery_settings_set_updated_at
before update on public.delivery_settings
for each row execute function public.set_updated_at();

drop trigger if exists payment_method_settings_set_updated_at on public.payment_method_settings;
create trigger payment_method_settings_set_updated_at
before update on public.payment_method_settings
for each row execute function public.set_updated_at();

create or replace function public.quote_delivery(p_area_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_area record;
  v_base_fee numeric(12, 2);
  v_rate_per_km numeric(12, 2);
  v_fee numeric(12, 2);
begin
  select id, city, name, distance_km into v_area
  from public.delivery_areas
  where id = p_area_id and is_enabled;
  if not found then
    raise exception 'Choose an enabled delivery area.' using errcode = '22023';
  end if;

  select base_fee, rate_per_km into v_base_fee, v_rate_per_km
  from public.delivery_settings where singleton = true;
  if not found or v_base_fee is null or v_rate_per_km is null then
    raise exception 'Delivery pricing has not been configured.' using errcode = '22023';
  end if;

  v_fee := round(v_base_fee + (v_area.distance_km * v_rate_per_km), 2);
  return jsonb_build_object(
    'areaId', v_area.id,
    'areaName', v_area.name,
    'city', v_area.city,
    'distanceKm', v_area.distance_km,
    'baseFee', v_base_fee,
    'ratePerKm', v_rate_per_km,
    'deliveryFee', v_fee
  );
end;
$$;

revoke all on function public.quote_delivery(uuid) from public;
grant execute on function public.quote_delivery(uuid) to anon, authenticated;

create or replace function public.create_order(
  p_customer jsonb,
  p_items jsonb,
  p_source text,
  p_payment_method text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_order_number text;
  v_source text := p_source;
  v_status text;
  v_payment_method text := p_payment_method;
  v_name text;
  v_phone text;
  v_normalized_phone text;
  v_address text;
  v_city text;
  v_notes text;
  v_area_id uuid;
  v_area_name text;
  v_distance_km numeric(8, 2);
  v_base_fee numeric(12, 2);
  v_rate_per_km numeric(12, 2);
  v_delivery_fee numeric(12, 2);
  v_subtotal numeric(12, 2) := 0;
  v_total numeric(12, 2);
  v_line jsonb;
  v_product_id uuid;
  v_pack_size integer;
  v_quantity integer;
  v_product_name text;
  v_chocolate_type text;
  v_flavour text;
  v_unit_price numeric(12, 2);
  v_lines jsonb := '[]'::jsonb;
begin
  if v_source is null or v_source not in ('website', 'whatsapp') then
    raise exception 'Unsupported order source.' using errcode = '22023';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'An order must contain at least one item.' using errcode = '22023';
  end if;
  if jsonb_array_length(p_items) > 50 then
    raise exception 'An order may contain at most 50 line items.' using errcode = '22023';
  end if;
  if p_customer is null or jsonb_typeof(p_customer) <> 'object' then
    raise exception 'Choose a delivery city and area.' using errcode = '22023';
  end if;

  v_area_id := (p_customer->>'areaId')::uuid;
  v_city := nullif(btrim(p_customer->>'city'), '');
  if v_area_id is null or v_city not in ('Islamabad', 'Rawalpindi') then
    raise exception 'Choose a valid delivery city and area.' using errcode = '22023';
  end if;

  select name, distance_km into v_area_name, v_distance_km
  from public.delivery_areas
  where id = v_area_id and city = v_city and is_enabled;
  if not found then
    raise exception 'That delivery area is no longer available.' using errcode = '22023';
  end if;

  select base_fee, rate_per_km into v_base_fee, v_rate_per_km
  from public.delivery_settings where singleton = true;
  if not found or v_base_fee is null or v_rate_per_km is null then
    raise exception 'Delivery pricing has not been configured.' using errcode = '22023';
  end if;
  v_delivery_fee := round(v_base_fee + (v_distance_km * v_rate_per_km), 2);

  if v_source = 'website' then
    v_name := nullif(btrim(p_customer->>'name'), '');
    v_phone := nullif(btrim(p_customer->>'phone'), '');
    v_address := nullif(btrim(p_customer->>'address'), '');
    v_notes := left(coalesce(p_customer->>'notes', ''), 1000);
    if v_name is null or v_phone is null or v_address is null then
      raise exception 'Valid customer name, phone, and address are required.' using errcode = '22023';
    end if;
    v_normalized_phone := regexp_replace(v_phone, '[^0-9+]', '', 'g');
    if v_normalized_phone !~ '^(03[0-9]{9}|(\+92|0092|92)3[0-9]{9})$' then
      raise exception 'Enter a valid Pakistani mobile number.' using errcode = '22023';
    end if;
    if v_payment_method is null or v_payment_method not in ('cash_on_delivery', 'bank_transfer', 'jazzcash', 'easypaisa') then
      raise exception 'Unsupported payment method.' using errcode = '22023';
    end if;
    if v_payment_method <> 'cash_on_delivery' and not exists (
      select 1 from public.payment_method_settings
      where method = v_payment_method and is_enabled
    ) then
      raise exception 'That payment method is currently unavailable.' using errcode = '22023';
    end if;
    v_status := 'New';
  else
    if v_payment_method is not null then
      raise exception 'WhatsApp orders do not set a payment method.' using errcode = '22023';
    end if;
    v_status := 'Unconfirmed';
  end if;

  v_order_number := 'NU-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
  insert into public.orders (
    order_number, customer_name, customer_phone, address, city, notes,
    subtotal, delivery_fee, delivery_area_id, delivery_area_name, delivery_distance_km,
    total, source, status, payment_method
  ) values (
    v_order_number, v_name, v_phone, v_address, v_city, coalesce(v_notes, ''),
    0, v_delivery_fee, v_area_id, v_area_name, v_distance_km,
    v_delivery_fee, v_source, v_status, v_payment_method
  ) returning id into v_order_id;

  for v_line in select value from jsonb_array_elements(p_items)
  loop
    v_product_id := (v_line->>'productId')::uuid;
    v_pack_size := (v_line->>'packSize')::integer;
    v_quantity := (v_line->>'quantity')::integer;
    if v_pack_size not in (6, 12, 24) or v_quantity < 1 or v_quantity > 99 then
      raise exception 'Invalid pack size or quantity.' using errcode = '22023';
    end if;

    select products.name, products.chocolate_type, products.flavour, product_pack_prices.price
    into v_product_name, v_chocolate_type, v_flavour, v_unit_price
    from public.products
    join public.product_pack_prices on product_pack_prices.product_id = products.id
    where products.id = v_product_id
      and products.is_visible
      and products.is_in_stock
      and product_pack_prices.pack_size = v_pack_size
    for share of products, product_pack_prices;

    if not found then
      raise exception 'A selected product is unavailable.' using errcode = '22023';
    end if;

    insert into public.order_items (
      order_id, product_id, product_name, chocolate_type, flavour,
      pack_size, quantity, unit_price
    ) values (
      v_order_id, v_product_id, v_product_name, v_chocolate_type, v_flavour,
      v_pack_size, v_quantity, v_unit_price
    );

    v_subtotal := v_subtotal + (v_unit_price * v_quantity);
    v_lines := v_lines || jsonb_build_array(jsonb_build_object(
      'productId', v_product_id,
      'productName', v_product_name,
      'chocolateType', v_chocolate_type,
      'flavour', v_flavour,
      'packSize', v_pack_size,
      'quantity', v_quantity,
      'unitPrice', v_unit_price
    ));
  end loop;

  v_total := v_subtotal + v_delivery_fee;
  update public.orders set subtotal = v_subtotal, total = v_total where id = v_order_id;
  insert into public.payments (order_id, method, status, amount)
  values (v_order_id, v_payment_method, 'Pending', v_total);

  return jsonb_build_object(
    'orderNumber', v_order_number,
    'items', v_lines,
    'subtotal', v_subtotal,
    'deliveryFee', v_delivery_fee,
    'deliveryAreaId', v_area_id,
    'deliveryArea', v_area_name,
    'deliveryCity', v_city,
    'distanceKm', v_distance_km,
    'total', v_total,
    'source', v_source,
    'status', v_status,
    'paymentMethod', v_payment_method,
    'paymentStatus', 'Pending',
    'createdAt', now()
  );
end;
$$;

revoke all on function public.create_order(jsonb, jsonb, text, text) from public;
grant execute on function public.create_order(jsonb, jsonb, text, text) to anon, authenticated;

create or replace function public.admin_update_order_status(
  p_order_id uuid,
  p_status text default null,
  p_payment_status text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admin access required.' using errcode = '42501';
  end if;
  if p_status is null and p_payment_status is null then
    raise exception 'At least one status value is required.' using errcode = '22023';
  end if;
  if p_status is not null and p_status not in ('Unconfirmed', 'New', 'Confirmed', 'Out for delivery', 'Delivered', 'Cancelled') then
    raise exception 'Invalid order status.' using errcode = '22023';
  end if;
  if p_payment_status is not null and p_payment_status not in ('Pending', 'Paid', 'Failed', 'Refunded') then
    raise exception 'Invalid payment status.' using errcode = '22023';
  end if;

  update public.orders
  set status = coalesce(p_status, status),
      payment_status = coalesce(p_payment_status, payment_status)
  where id = p_order_id;
  if not found then
    raise exception 'Order not found.' using errcode = 'P0002';
  end if;

  if p_payment_status is not null then
    update public.payments set status = p_payment_status where order_id = p_order_id;
  end if;
  return jsonb_build_object('updated', true);
end;
$$;

revoke all on function public.admin_update_order_status(uuid, text, text) from public;
grant execute on function public.admin_update_order_status(uuid, text, text) to authenticated;
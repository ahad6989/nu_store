create table if not exists public.admin_users (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  chocolate_type text not null check (chocolate_type in ('Milk', 'White', 'Pink')),
  flavour text not null,
  description text not null default '',
  ingredients text[] not null default '{}',
  allergens text[] not null default '{}',
  image_paths text[] not null default '{}',
  is_in_stock boolean not null default true,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_pack_prices (
  product_id uuid not null references public.products (id) on delete cascade,
  pack_size integer not null check (pack_size in (6, 12, 24)),
  price numeric(12, 2) not null check (price > 0),
  primary key (product_id, pack_size)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text,
  customer_phone text,
  address text,
  city text check (city is null or city in ('Islamabad', 'Rawalpindi')),
  notes text not null default '',
  total numeric(12, 2) not null default 0 check (total >= 0),
  source text not null check (source in ('website', 'whatsapp')),
  status text not null check (status in ('Unconfirmed', 'New', 'Confirmed', 'Out for delivery', 'Delivered', 'Cancelled')),
  payment_method text check (payment_method is null or payment_method in ('cash_on_delivery', 'bank_transfer', 'jazzcash', 'easypaisa')),
  payment_status text not null default 'Pending' check (payment_status in ('Pending', 'Paid', 'Failed', 'Refunded')),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  chocolate_type text not null,
  flavour text not null,
  pack_size integer not null check (pack_size in (6, 12, 24)),
  quantity integer not null check (quantity > 0),
  unit_price numeric(12, 2) not null check (unit_price > 0)
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  method text check (method is null or method in ('cash_on_delivery', 'bank_transfer', 'jazzcash', 'easypaisa')),
  status text not null default 'Pending' check (status in ('Pending', 'Paid', 'Failed', 'Refunded')),
  reference text,
  amount numeric(12, 2) not null check (amount >= 0),
  created_at timestamptz not null default now()
);

create index if not exists order_items_order_id_idx on public.order_items (order_id);
create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists payments_order_id_idx on public.payments (order_id);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.product_pack_prices enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;

drop policy if exists "admins may read own allowlist row" on public.admin_users;
create policy "admins may read own allowlist row"
on public.admin_users for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "read visible products or admin products" on public.products;
create policy "read visible products or admin products"
on public.products for select to anon, authenticated
using (is_visible or (select public.is_admin()));

drop policy if exists "admins insert products" on public.products;
create policy "admins insert products"
on public.products for insert to authenticated
with check ((select public.is_admin()));

drop policy if exists "admins update products" on public.products;
create policy "admins update products"
on public.products for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "admins delete products" on public.products;
create policy "admins delete products"
on public.products for delete to authenticated
using ((select public.is_admin()));

drop policy if exists "read prices for visible products or admin prices" on public.product_pack_prices;
create policy "read prices for visible products or admin prices"
on public.product_pack_prices for select to anon, authenticated
using (
  (select public.is_admin())
  or exists (
    select 1 from public.products
    where products.id = product_pack_prices.product_id and products.is_visible
  )
);

drop policy if exists "admins insert pack prices" on public.product_pack_prices;
create policy "admins insert pack prices"
on public.product_pack_prices for insert to authenticated
with check ((select public.is_admin()));

drop policy if exists "admins update pack prices" on public.product_pack_prices;
create policy "admins update pack prices"
on public.product_pack_prices for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "admins delete pack prices" on public.product_pack_prices;
create policy "admins delete pack prices"
on public.product_pack_prices for delete to authenticated
using ((select public.is_admin()));

drop policy if exists "admins read orders" on public.orders;
create policy "admins read orders"
on public.orders for select to authenticated
using ((select public.is_admin()));

drop policy if exists "admins update orders" on public.orders;
create policy "admins update orders"
on public.orders for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "admins read order items" on public.order_items;
create policy "admins read order items"
on public.order_items for select to authenticated
using ((select public.is_admin()));

drop policy if exists "admins read payments" on public.payments;
create policy "admins read payments"
on public.payments for select to authenticated
using ((select public.is_admin()));

drop policy if exists "admins update payments" on public.payments;
create policy "admins update payments"
on public.payments for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

revoke all on public.admin_users, public.products, public.product_pack_prices, public.orders, public.order_items, public.payments from anon, authenticated;
grant select on public.admin_users to authenticated;
grant select on public.products, public.product_pack_prices to anon, authenticated;
grant insert, update, delete on public.products, public.product_pack_prices to authenticated;
grant select, update on public.orders to authenticated;
grant select on public.order_items to authenticated;
grant select, update on public.payments to authenticated;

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
  v_line jsonb;
  v_product_id uuid;
  v_pack_size integer;
  v_quantity integer;
  v_product_name text;
  v_chocolate_type text;
  v_flavour text;
  v_unit_price numeric(12, 2);
  v_total numeric(12, 2) := 0;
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

  if v_source = 'website' then
    if p_customer is null or jsonb_typeof(p_customer) <> 'object' then
      raise exception 'Customer details are required for website orders.' using errcode = '22023';
    end if;
    v_name := nullif(btrim(p_customer->>'name'), '');
    v_phone := nullif(btrim(p_customer->>'phone'), '');
    v_address := nullif(btrim(p_customer->>'address'), '');
    v_city := nullif(btrim(p_customer->>'city'), '');
    v_notes := left(coalesce(p_customer->>'notes', ''), 1000);
    if v_name is null or v_phone is null or v_address is null or v_city is null or v_city not in ('Islamabad', 'Rawalpindi') then
      raise exception 'Valid customer name, phone, address, and delivery city are required.' using errcode = '22023';
    end if;
    v_normalized_phone := regexp_replace(v_phone, '[^0-9+]', '', 'g');
    if v_normalized_phone !~ '^(03[0-9]{9}|(\+92|0092|92)3[0-9]{9})$' then
      raise exception 'Enter a valid Pakistani mobile number.' using errcode = '22023';
    end if;
    if v_payment_method is null or v_payment_method not in ('cash_on_delivery', 'bank_transfer', 'jazzcash', 'easypaisa') then
      raise exception 'Unsupported payment method.' using errcode = '22023';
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
    total, source, status, payment_method
  ) values (
    v_order_number, v_name, v_phone, v_address, v_city, coalesce(v_notes, ''),
    0, v_source, v_status, v_payment_method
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

    v_total := v_total + (v_unit_price * v_quantity);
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

  update public.orders set total = v_total where id = v_order_id;

  insert into public.payments (order_id, method, status, amount)
  values (v_order_id, v_payment_method, 'Pending', v_total);

  return jsonb_build_object(
    'orderNumber', v_order_number,
    'items', v_lines,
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

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "read visible product images or admin images" on storage.objects;
create policy "read visible product images or admin images"
on storage.objects for select to anon, authenticated
using (
  bucket_id = 'product-images'
  and (
    (select public.is_admin())
    or exists (
      select 1 from public.products
      where products.id::text = (storage.foldername(name))[1]
        and products.is_visible
    )
  )
);

drop policy if exists "admins upload product images" on storage.objects;
create policy "admins upload product images"
on storage.objects for insert to authenticated
with check (bucket_id = 'product-images' and (select public.is_admin()));

drop policy if exists "admins update product images" on storage.objects;
create policy "admins update product images"
on storage.objects for update to authenticated
using (bucket_id = 'product-images' and (select public.is_admin()))
with check (bucket_id = 'product-images' and (select public.is_admin()));

drop policy if exists "admins delete product images" on storage.objects;
create policy "admins delete product images"
on storage.objects for delete to authenticated
using (bucket_id = 'product-images' and (select public.is_admin()));
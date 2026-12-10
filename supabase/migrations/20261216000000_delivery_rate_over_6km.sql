insert into public.delivery_settings (singleton, base_fee, rate_per_km)
values (true, 250, 50)
on conflict (singleton) do update set
  base_fee = coalesce(public.delivery_settings.base_fee, excluded.base_fee),
  rate_per_km = coalesce(public.delivery_settings.rate_per_km, excluded.rate_per_km);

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

  v_fee := round(v_base_fee + (greatest(v_area.distance_km - 6, 0) * v_rate_per_km), 2);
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

do $$
begin
  if to_regprocedure('public.create_order(jsonb,jsonb,text,text)') is not null
    and to_regprocedure('public.create_order_linear_delivery(jsonb,jsonb,text,text)') is null then
    execute 'alter function public.create_order(jsonb, jsonb, text, text) rename to create_order_linear_delivery';
  end if;
end;
$$;

revoke all on function public.create_order_linear_delivery(jsonb, jsonb, text, text) from public, anon, authenticated;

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
  v_result jsonb;
  v_order_id uuid;
  v_subtotal numeric(12, 2);
  v_distance_km numeric(8, 2);
  v_base_fee numeric(12, 2);
  v_rate_per_km numeric(12, 2);
  v_delivery_fee numeric(12, 2);
  v_total numeric(12, 2);
begin
  v_result := public.create_order_linear_delivery(p_customer, p_items, p_source, p_payment_method);

  select id, subtotal, delivery_distance_km
  into v_order_id, v_subtotal, v_distance_km
  from public.orders
  where order_number = v_result->>'orderNumber'
  for update;
  if not found then
    raise exception 'New order record could not be loaded.' using errcode = 'P0002';
  end if;

  select base_fee, rate_per_km into v_base_fee, v_rate_per_km
  from public.delivery_settings where singleton = true;
  if not found or v_base_fee is null or v_rate_per_km is null then
    raise exception 'Delivery pricing has not been configured.' using errcode = '22023';
  end if;

  v_delivery_fee := round(v_base_fee + (greatest(v_distance_km - 6, 0) * v_rate_per_km), 2);
  v_total := v_subtotal + v_delivery_fee;

  update public.orders
  set delivery_fee = v_delivery_fee, total = v_total
  where id = v_order_id;

  update public.payments set amount = v_total where order_id = v_order_id;

  return v_result || jsonb_build_object(
    'deliveryFee', v_delivery_fee,
    'total', v_total
  );
end;
$$;

revoke all on function public.create_order(jsonb, jsonb, text, text) from public, anon, authenticated;
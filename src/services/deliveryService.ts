import { requireSupabase } from '../lib/supabaseClient';
import type { DeliveryArea, DeliveryQuote, DeliverySettings } from '../types/delivery';
import type { DeliveryCity } from '../types/order';

interface DeliveryAreaRow {
  id: string;
  city: DeliveryCity;
  name: string;
  distance_km: number | string;
  is_enabled: boolean;
}

function mapArea(row: DeliveryAreaRow): DeliveryArea {
  return { id: row.id, city: row.city, name: row.name, distanceKm: Number(row.distance_km), isEnabled: row.is_enabled };
}

export async function listDeliveryAreas(city?: DeliveryCity, includeDisabled = false): Promise<DeliveryArea[]> {
  let query = requireSupabase().from('delivery_areas').select('id,city,name,distance_km,is_enabled').order('city').order('name');
  if (city) query = query.eq('city', city);
  if (!includeDisabled) query = query.eq('is_enabled', true);
  const { data, error } = await query;
  if (error) throw error;
  return (data as unknown as DeliveryAreaRow[]).map(mapArea);
}

export async function getDeliverySettings(): Promise<DeliverySettings> {
  const { data, error } = await requireSupabase().from('delivery_settings').select('base_fee,base_distance_km,rate_per_km').eq('singleton', true).maybeSingle();
  if (error) throw error;
  return {
    baseFee: data?.base_fee == null ? null : Number(data.base_fee),
    baseDistanceKm: data?.base_distance_km == null ? null : Number(data.base_distance_km),
    ratePerKm: data?.rate_per_km == null ? null : Number(data.rate_per_km),
  };
}

export async function quoteDelivery(areaId: string): Promise<DeliveryQuote> {
  const { data, error } = await requireSupabase().rpc('quote_delivery', { p_area_id: areaId });
  if (error) throw error;
  const quote = data as unknown as {
    areaId: string; areaName: string; city: DeliveryCity; distanceKm: number;
    baseFee: number; baseDistanceKm: number; ratePerKm: number; deliveryFee: number;
  };
  return {
    id: quote.areaId,
    name: quote.areaName,
    city: quote.city,
    distanceKm: Number(quote.distanceKm),
    baseFee: Number(quote.baseFee),
    baseDistanceKm: Number(quote.baseDistanceKm),
    ratePerKm: Number(quote.ratePerKm),
    deliveryFee: Number(quote.deliveryFee),
    isEnabled: true,
  };
}
import { requireSupabase } from '../lib/supabaseClient';
import type { DeliveryArea, DeliverySettings } from '../types/delivery';
import type { DeliveryCity } from '../types/order';
import { listDeliveryAreas } from './deliveryService';

export interface DeliveryAreaInput {
  id?: string;
  city: DeliveryCity;
  name: string;
  distanceKm: number;
  isEnabled: boolean;
}

export async function listAdminDeliveryAreas(): Promise<DeliveryArea[]> {
  return listDeliveryAreas(undefined, true);
}

export async function saveDeliveryArea(input: DeliveryAreaInput): Promise<void> {
  const { error } = await requireSupabase().from('delivery_areas').upsert({
    ...(input.id ? { id: input.id } : {}),
    city: input.city,
    name: input.name.trim(),
    distance_km: input.distanceKm,
    is_enabled: input.isEnabled,
  });
  if (error) throw error;
}

export async function deleteDeliveryArea(id: string): Promise<void> {
  const { error } = await requireSupabase().from('delivery_areas').delete().eq('id', id);
  if (error) throw error;
}

export async function saveDeliverySettings(settings: DeliverySettings): Promise<void> {
  if (settings.baseFee === null || settings.baseDistanceKm === null || settings.ratePerKm === null) {
    throw new Error('The fixed fee, included distance, and additional per-kilometre fee are required.');
  }
  const { error } = await requireSupabase().from('delivery_settings').update({
    base_fee: settings.baseFee,
    base_distance_km: settings.baseDistanceKm,
    rate_per_km: settings.ratePerKm,
  }).eq('singleton', true);
  if (error) throw error;
}
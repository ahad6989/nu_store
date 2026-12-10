import type { DeliveryCity } from './order';

export interface DeliveryArea {
  id: string;
  city: DeliveryCity;
  name: string;
  distanceKm: number;
  isEnabled: boolean;
}

export interface DeliverySettings {
  baseFee: number | null;
  ratePerKm: number | null;
}

export interface DeliveryQuote extends DeliveryArea {
  baseFee: number;
  ratePerKm: number;
  deliveryFee: number;
}
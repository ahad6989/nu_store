import { useEffect, useState } from 'react';
import { deliveryCities } from '../../../config/delivery';
import { listDeliveryAreas } from '../../../services/deliveryService';
import type { DeliveryArea } from '../../../types/delivery';
import type { DeliveryCity } from '../../../types/order';

interface DeliveryAreaSelectorProps {
  city: DeliveryCity;
  areaId: string;
  onCityChange: (city: DeliveryCity) => void;
  onAreaChange: (areaId: string) => void;
  cityError?: string;
  areaError?: string;
}

export default function DeliveryAreaSelector({ city, areaId, onCityChange, onAreaChange, cityError, areaError }: DeliveryAreaSelectorProps) {
  const [areas, setAreas] = useState<DeliveryArea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError('');
    listDeliveryAreas(city).then((result) => {
      if (active) setAreas(result);
    }).catch((loadError: unknown) => {
      const details = loadError && typeof loadError === 'object' ? loadError as { code?: string; message?: string } : {};
      const message = details.code === 'PGRST205' || details.message?.includes('delivery_areas')
        ? 'Delivery areas table is missing. Apply supabase/migrations/20261211000000_delivery_and_payment_settings.sql.'
        : 'Could not load delivery areas.';
      if (active) setLoadError(message);
    }).finally(() => {
      if (active) setIsLoading(false);
    });
    return () => { active = false; };
  }, [city]);

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <label className="grid gap-2 text-xs font-semibold" htmlFor="delivery-city">
        <span><span aria-hidden="true" className="mr-1 text-red-600">*</span>City</span>
        <select className="focus-ring min-h-12 w-full rounded-sm border border-[#d6cec3] bg-[#fbf9f5] px-3 text-sm font-normal" id="delivery-city" onChange={(event) => onCityChange(event.target.value as DeliveryCity)} required value={city}>
          {deliveryCities.map((availableCity) => <option key={availableCity} value={availableCity}>{availableCity}</option>)}
        </select>
        {cityError && <span className="text-xs font-normal text-berry" role="alert">{cityError}</span>}
      </label>
      <label className="grid gap-2 text-xs font-semibold" htmlFor="delivery-area">
        <span><span aria-hidden="true" className="mr-1 text-red-600">*</span>Delivery area</span>
        <select aria-describedby={areaError ? 'delivery-area-error' : undefined} aria-invalid={Boolean(areaError)} className="focus-ring min-h-12 w-full rounded-sm border border-[#d6cec3] bg-[#fbf9f5] px-3 text-sm font-normal" disabled={isLoading || areas.length === 0} id="delivery-area" onChange={(event) => onAreaChange(event.target.value)} required value={areaId}>
          <option value="">{isLoading ? 'Loading areas…' : 'Choose an area'}</option>
          {areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}
        </select>
        {areaError && <span className="text-xs font-normal text-berry" id="delivery-area-error" role="alert">{areaError}</span>}
        {!isLoading && !loadError && areas.length === 0 && <span className="text-[11px] font-normal text-[#81766b]">No enabled areas for this city yet.</span>}
        {loadError && <span className="text-xs font-normal text-berry" role="alert">{loadError}</span>}
      </label>
    </div>
  );
}
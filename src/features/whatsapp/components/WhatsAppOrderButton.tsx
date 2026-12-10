import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { whatsappConfig } from '../../../config/whatsapp';
import { useDeliveryQuote } from '../../delivery/hooks/useDeliveryQuote';
import DeliveryAreaSelector from '../../delivery/components/DeliveryAreaSelector';
import type { DeliveryCity } from '../../../types/order';
import Button from '../../../components/ui/Button';
import { useWhatsAppOrder } from '../hooks/useWhatsAppOrder';

export default function WhatsAppOrderButton() {
  const [city, setCity] = useState<DeliveryCity>('Islamabad');
  const [areaId, setAreaId] = useState('');
  const { quote, error: quoteError } = useDeliveryQuote(areaId);
  const { orderOnWhatsApp, isPreparing, error } = useWhatsAppOrder(city, areaId);
  return (
    <div className="grid gap-2">
      <DeliveryAreaSelector areaId={areaId} city={city} onAreaChange={setAreaId} onCityChange={(value) => { setCity(value); setAreaId(''); }} />
      {quote && <p className="text-[11px] text-[#766a60]">Delivery to {quote.name}: {quote.distanceKm} km · {quote.deliveryFee.toLocaleString('en-PK')} PKR</p>}
      {quoteError && <p className="text-xs text-[#9c4e58]" role="alert">{quoteError}</p>}
      <Button className="w-full" disabled={isPreparing || !quote} onClick={orderOnWhatsApp} variant="secondary" type="button">
        <MessageCircle size={17} /> {isPreparing ? 'Preparing message…' : 'Order on WhatsApp'}
      </Button>
      {whatsappConfig.isPlaceholder && <p className="text-center text-[10px] leading-4 text-[#8b7f74]">WhatsApp contact is a placeholder number. Replace it in config before launch.</p>}
      {error && <p className="text-xs text-[#9c4e58]" role="alert">{error}</p>}
    </div>
  );
}
import { MessageCircle } from 'lucide-react';
import { whatsappConfig } from '../../../config/whatsapp';
import Button from '../../../components/ui/Button';
import { useWhatsAppOrder } from '../hooks/useWhatsAppOrder';

export default function WhatsAppOrderButton() {
  const { orderOnWhatsApp, isPreparing, error } = useWhatsAppOrder();
  return (
    <div className="grid gap-2">
      <Button className="w-full" disabled={isPreparing} onClick={orderOnWhatsApp} variant="secondary" type="button">
        <MessageCircle size={17} /> {isPreparing ? 'Preparing message…' : 'Order on WhatsApp'}
      </Button>
      {whatsappConfig.isPlaceholder && <p className="text-center text-[10px] leading-4 text-[#8b7f74]">WhatsApp contact is a placeholder number. Replace it in config before launch.</p>}
      {error && <p className="text-xs text-[#9c4e58]" role="alert">{error}</p>}
    </div>
  );
}
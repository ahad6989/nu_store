import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import Button from '../../../components/ui/Button';
import { useWhatsAppOrder } from '../hooks/useWhatsAppOrder';
import { getPublicWhatsAppSettings } from '../../../services/whatsappSettingsService';
import type { WhatsAppSettings } from '../../../types/whatsappSettings';
import { useEffect } from 'react';

export default function WhatsAppOrderButton() {
  const [whatsappSettings, setWhatsAppSettings] = useState<WhatsAppSettings | null>(null);
  const [whatsappLoadError, setWhatsAppLoadError] = useState('');
  const [isLoadingWhatsApp, setIsLoadingWhatsApp] = useState(true);
  const { orderOnWhatsApp, isPreparing, error } = useWhatsAppOrder(whatsappSettings?.phoneNumber ?? '');

  useEffect(() => {
    let active = true;
    getPublicWhatsAppSettings().then((settings) => {
      if (active) setWhatsAppSettings(settings);
    }).catch((loadError: unknown) => {
      const details = loadError && typeof loadError === 'object' ? loadError as { code?: string; message?: string } : {};
      const message = details.code === 'PGRST205' || details.message?.includes('whatsapp_settings')
        ? 'WhatsApp settings table is missing. Apply supabase/migrations/20261212000000_whatsapp_contact_setting.sql.'
        : 'WhatsApp contact could not be loaded. Check the admin WhatsApp settings and migration.';
      if (active) setWhatsAppLoadError(message);
    }).finally(() => {
      if (active) setIsLoadingWhatsApp(false);
    });
    return () => { active = false; };
  }, []);
  return (
    <div className="grid gap-2">
      <Button className="w-full" disabled={isPreparing || isLoadingWhatsApp || !whatsappSettings} onClick={orderOnWhatsApp} variant="secondary" type="button">
        <MessageCircle size={17} /> {isPreparing ? 'Preparing message…' : 'Order on WhatsApp'}
      </Button>
      {whatsappSettings && <p className="text-center text-[10px] leading-4 text-[#8b7f74]">No customer details needed. WhatsApp opens with your cart items and the message ready; tap Send to deliver it.</p>}
      {whatsappLoadError && <p className="text-xs text-[#9c4e58]" role="alert">{whatsappLoadError}</p>}
      {!isLoadingWhatsApp && !whatsappLoadError && !whatsappSettings && <p className="text-center text-[10px] leading-4 text-[#8b7f74]">WhatsApp ordering is unavailable until the store enables its contact number.</p>}
      {error && <p className="text-xs text-[#9c4e58]" role="alert">{error}</p>}
    </div>
  );
}
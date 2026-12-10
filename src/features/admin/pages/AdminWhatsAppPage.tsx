import { useEffect, useState } from 'react';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import Input from '../../../components/ui/Input';
import { getAdminWhatsAppSettings, saveWhatsAppSettings } from '../../../services/whatsappSettingsService';

export default function AdminWhatsAppPage() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isEnabled, setIsEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    void getAdminWhatsAppSettings().then((settings) => {
      if (!active) return;
      setPhoneNumber(settings.phoneNumber);
      setIsEnabled(settings.isEnabled);
    }).catch(() => {
      if (active) setError('Could not load WhatsApp settings. Apply the WhatsApp settings migration and verify admin access.');
    }).finally(() => {
      if (active) setIsLoading(false);
    });
    return () => { active = false; };
  }, []);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setNotice('');
    setIsSaving(true);
    try {
      await saveWhatsAppSettings(phoneNumber, isEnabled);
      const settings = await getAdminWhatsAppSettings();
      setPhoneNumber(settings.phoneNumber);
      setNotice(settings.isEnabled ? 'WhatsApp ordering is enabled.' : 'WhatsApp number saved and ordering is disabled.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save WhatsApp settings.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="max-w-2xl">
      <p className="mb-1 text-[10px] font-semibold uppercase text-sage">Configuration</p>
      <h1 className="display-title text-[38px] leading-none">WhatsApp orders</h1>
      <p className="mt-3 text-xs leading-5 text-[#766a60]">The cart button opens a WhatsApp chat to this number with the order items, delivery area, fee, and total prefilled. Customers still confirm the order by sending the message.</p>
      <Card className="mt-6 p-5 sm:p-6">
        {isLoading ? <p className="text-sm text-[#766a60]">Loading WhatsApp settings…</p> : (
          <form className="grid gap-5" onSubmit={save}>
            <label className="grid gap-2 text-xs font-semibold" htmlFor="whatsapp-number">
              WhatsApp number
              <Input autoComplete="tel" id="whatsapp-number" inputMode="tel" onChange={(event) => setPhoneNumber(event.target.value)} placeholder="+92 300 1234567" value={phoneNumber} />
              <span className="text-[11px] font-normal leading-5 text-[#81766b]">Include the country code. Pakistani numbers starting with 03 are converted to +92 automatically.</span>
            </label>
            <label className="flex items-center gap-3 text-sm"><input checked={isEnabled} onChange={(event) => setIsEnabled(event.target.checked)} type="checkbox" />Enable “Order on WhatsApp” in the cart</label>
            {error && <p className="text-xs text-berry" role="alert">{error}</p>}
            {notice && <p className="text-xs text-sage" role="status">{notice}</p>}
            <Button className="w-full sm:w-auto" disabled={isSaving} type="submit">{isSaving ? 'Saving…' : 'Save WhatsApp settings'}</Button>
          </form>
        )}
      </Card>
    </section>
  );
}
import { useState } from 'react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import type { DeliverySettings } from '../../../types/delivery';

interface DeliveryPricingFormProps {
  settings: DeliverySettings;
  onSave: (settings: DeliverySettings) => Promise<void>;
}

export default function DeliveryPricingForm({ settings, onSave }: DeliveryPricingFormProps) {
  const [baseFee, setBaseFee] = useState(settings.baseFee === null ? '' : String(settings.baseFee));
  const [baseDistanceKm, setBaseDistanceKm] = useState(settings.baseDistanceKm === null ? '' : String(settings.baseDistanceKm));
  const [ratePerKm, setRatePerKm] = useState(settings.ratePerKm === null ? '' : String(settings.ratePerKm));
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setNotice('');
    setIsSaving(true);
    try {
      await onSave({ baseFee: Number(baseFee), baseDistanceKm: Number(baseDistanceKm), ratePerKm: Number(ratePerKm) });
      setNotice('Delivery rates saved.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save delivery rates.');
    } finally { setIsSaving(false); }
  }

  return (
    <form className="grid gap-4 border-b border-[#ded8ce] pb-6 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end" onSubmit={submit}>
      <label className="grid gap-2 text-xs font-semibold">Fixed delivery fee (PKR)<Input min="0" onChange={(event) => setBaseFee(event.target.value)} required step="0.01" type="number" value={baseFee} /></label>
      <label className="grid gap-2 text-xs font-semibold">Included distance (km)<Input min="0" onChange={(event) => setBaseDistanceKm(event.target.value)} required step="0.01" type="number" value={baseDistanceKm} /></label>
      <label className="grid gap-2 text-xs font-semibold">Additional fee per km (PKR)<Input min="0" onChange={(event) => setRatePerKm(event.target.value)} required step="0.01" type="number" value={ratePerKm} /></label>
      <Button disabled={isSaving} type="submit">{isSaving ? 'Saving…' : 'Save rates'}</Button>
      {error && <p className="text-xs text-berry sm:col-span-3" role="alert">{error}</p>}{notice && <p className="text-xs text-sage sm:col-span-3" role="status">{notice}</p>}
    </form>
  );
}
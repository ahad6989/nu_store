import { useState } from 'react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { deliveryCities } from '../../../config/delivery';
import type { DeliveryAreaInput } from '../../../services/adminDeliveryService';
import type { DeliveryArea } from '../../../types/delivery';

interface DeliveryAreaEditorProps {
  area: DeliveryArea | null;
  onSave: (input: DeliveryAreaInput) => Promise<void>;
  onCancel: () => void;
}

export default function DeliveryAreaEditor({ area, onSave, onCancel }: DeliveryAreaEditorProps) {
  const [city, setCity] = useState(area?.city ?? 'Islamabad');
  const [name, setName] = useState(area?.name ?? '');
  const [distance, setDistance] = useState(area ? String(area.distanceKm) : '');
  const [isEnabled, setIsEnabled] = useState(area?.isEnabled ?? true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setIsSaving(true);
    try {
      await onSave({ id: area?.id, city, name, distanceKm: Number(distance), isEnabled });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save this area.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="grid gap-4 rounded-sm border border-[#d6cec3] bg-paper p-4 sm:grid-cols-2" onSubmit={submit}>
      <label className="grid gap-2 text-xs font-semibold">City<select className="focus-ring min-h-11 rounded-sm border border-[#d6cec3] bg-white px-3 text-sm font-normal" onChange={(event) => setCity(event.target.value as typeof city)} value={city}>{deliveryCities.map((availableCity) => <option key={availableCity}>{availableCity}</option>)}</select></label>
      <label className="grid gap-2 text-xs font-semibold">Area name<Input onChange={(event) => setName(event.target.value)} required value={name} /></label>
      <label className="grid gap-2 text-xs font-semibold">Distance from delivery base (km)<Input min="0" onChange={(event) => setDistance(event.target.value)} required step="0.01" type="number" value={distance} /></label>
      <label className="flex items-center gap-3 text-xs font-semibold"><input checked={isEnabled} onChange={(event) => setIsEnabled(event.target.checked)} type="checkbox" />Enabled for customers</label>
      {error && <p className="text-xs text-berry sm:col-span-2" role="alert">{error}</p>}
      <div className="flex gap-2 sm:col-span-2"><Button disabled={isSaving} type="submit">{isSaving ? 'Saving…' : 'Save area'}</Button><Button onClick={onCancel} type="button" variant="secondary">Cancel</Button></div>
    </form>
  );
}
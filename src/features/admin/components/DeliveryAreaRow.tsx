import { useState } from 'react';
import Button from '../../../components/ui/Button';
import type { DeliveryArea } from '../../../types/delivery';

interface DeliveryAreaRowProps {
  area: DeliveryArea;
  onEdit: () => void;
  onToggle: () => Promise<void>;
  onDelete: () => Promise<void>;
}

export default function DeliveryAreaRow({ area, onEdit, onToggle, onDelete }: DeliveryAreaRowProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');

  async function run(action: () => Promise<void>) {
    setIsBusy(true);
    setError('');
    try { await action(); } catch { setError('Could not update this area.'); } finally { setIsBusy(false); }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2dcd2] py-3">
      <div><p className="text-sm font-semibold">{area.name} <span className="font-normal text-[#766a60]">· {area.city}</span></p><p className="mt-1 text-xs text-[#766a60]">{area.distanceKm} km · {area.isEnabled ? 'Enabled' : 'Disabled'}</p>{error && <p className="mt-1 text-xs text-berry" role="alert">{error}</p>}{confirmDelete && <p className="mt-1 text-xs text-[#795144]">Delete area? Existing orders retain their saved area name. <button className="underline" onClick={() => setConfirmDelete(false)} type="button">Cancel</button></p>}</div>
      <div className="flex gap-2"><Button className="min-h-9 px-3 text-xs" onClick={onEdit} variant="secondary">Edit</Button><Button className="min-h-9 px-3 text-xs" disabled={isBusy} onClick={() => void run(onToggle)} variant="secondary">{area.isEnabled ? 'Disable' : 'Enable'}</Button>{confirmDelete ? <Button className="min-h-9 px-3 text-xs" disabled={isBusy} onClick={() => void run(onDelete)}>Confirm delete</Button> : <Button className="min-h-9 px-3 text-xs" onClick={() => setConfirmDelete(true)} variant="quiet">Delete</Button>}</div>
    </div>
  );
}
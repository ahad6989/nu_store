import { useEffect, useState } from 'react';
import { getDeliverySettings } from '../../../services/deliveryService';
import { deleteDeliveryArea, listAdminDeliveryAreas, saveDeliveryArea, saveDeliverySettings } from '../../../services/adminDeliveryService';
import type { DeliveryAreaInput } from '../../../services/adminDeliveryService';
import type { DeliveryArea } from '../../../types/delivery';
import type { DeliverySettings } from '../../../types/delivery';
import DeliveryAreaEditor from '../components/DeliveryAreaEditor';
import DeliveryAreaRow from '../components/DeliveryAreaRow';
import DeliveryPricingForm from '../components/DeliveryPricingForm';

const emptySettings: DeliverySettings = { baseFee: null, baseDistanceKm: null, ratePerKm: null };

function getLoadError(error: unknown): string {
  const details = error && typeof error === 'object' ? error as { code?: string; message?: string } : {};
  if (details.code === 'PGRST205' || details.message?.includes('delivery_areas') || details.message?.includes('delivery_settings')) {
    return 'Delivery tables are missing. Apply supabase/migrations/20261211000000_delivery_and_payment_settings.sql in Supabase SQL Editor, then reload.';
  }
  if (details.code === '42501') return 'Admin access was denied. Check that your signed-in user is listed in admin_users.';
  return 'Could not load delivery settings. Check the Supabase connection and admin access.';
}

export default function AdminDeliveryPage() {
  const [areas, setAreas] = useState<DeliveryArea[]>([]);
  const [settings, setSettings] = useState(emptySettings);
  const [editing, setEditing] = useState<DeliveryArea | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState('');

  async function refresh() {
    setError('');
    try {
      const [nextAreas, nextSettings] = await Promise.all([listAdminDeliveryAreas(), getDeliverySettings()]);
      setAreas(nextAreas);
      setSettings(nextSettings);
    } catch (loadError: unknown) { setError(getLoadError(loadError)); }
  }

  useEffect(() => { void refresh(); }, []);

  async function saveArea(input: DeliveryAreaInput) {
    await saveDeliveryArea(input);
    setEditing(null);
    setIsAdding(false);
    await refresh();
  }

  return (
    <section>
      <p className="mb-1 text-[10px] font-semibold uppercase text-sage">Configuration</p><h1 className="display-title text-[38px] leading-none">Delivery</h1>
      <p className="mt-3 max-w-2xl text-xs leading-5 text-[#766a60]">Delivery is {settings.baseFee === null || settings.baseDistanceKm === null ? 'not configured' : `${settings.baseFee} PKR through ${settings.baseDistanceKm} km`}; then {settings.ratePerKm ?? '—'} PKR is added per additional kilometre. Checkout also needs an enabled area.</p>
      {error && <p className="mt-4 text-sm text-berry" role="alert">{error}</p>}
      <section className="mt-7"><h2 className="display-title mb-4 text-[27px]">Distance pricing</h2><DeliveryPricingForm key={`${settings.baseFee}-${settings.baseDistanceKm}-${settings.ratePerKm}`} onSave={async (nextSettings) => { await saveDeliverySettings(nextSettings); await refresh(); }} settings={settings} /></section>
      <section className="mt-7"><div className="mb-3 flex items-center justify-between gap-3"><h2 className="display-title text-[27px]">Delivery areas</h2><button className="focus-ring text-xs font-semibold underline underline-offset-4" onClick={() => { setEditing(null); setIsAdding(true); }} type="button">Add area</button></div>
        {isAdding && <div className="mb-4"><DeliveryAreaEditor area={null} onCancel={() => setIsAdding(false)} onSave={saveArea} /></div>}
        <div className="divide-y divide-[#e2dcd2]">{areas.map((area) => editing?.id === area.id ? <DeliveryAreaEditor area={area} key={area.id} onCancel={() => setEditing(null)} onSave={saveArea} /> : <DeliveryAreaRow area={area} key={area.id} onDelete={async () => { await deleteDeliveryArea(area.id); await refresh(); }} onEdit={() => { setIsAdding(false); setEditing(area); }} onToggle={async () => { await saveDeliveryArea({ id: area.id, city: area.city, name: area.name, distanceKm: area.distanceKm, isEnabled: !area.isEnabled }); await refresh(); }} />)}</div>
        {areas.length === 0 && !error && <p className="py-5 text-xs text-[#766a60]">No areas created yet.</p>}
      </section>
    </section>
  );
}
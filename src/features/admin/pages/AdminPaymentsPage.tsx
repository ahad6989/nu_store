import { useEffect, useState } from 'react';
import { listAdminPaymentSettings } from '../../../services/paymentSettingsService';
import type { PaymentMethodSetting } from '../../../types/paymentSettings';
import PaymentMethodSettingsCard from '../components/PaymentMethodSettingsCard';

function getLoadError(error: unknown): string {
  const details = error && typeof error === 'object' ? error as { code?: string; message?: string } : {};
  if (details.code === 'PGRST205' || details.message?.includes('payment_method_settings')) {
    return 'Payment settings table is missing. Apply supabase/migrations/20261211000000_delivery_and_payment_settings.sql in Supabase SQL Editor, then reload.';
  }
  if (details.code === '42501') return 'Admin access was denied. Check that your signed-in user is listed in admin_users.';
  return 'Could not load payment settings. Check the Supabase connection and admin access.';
}

export default function AdminPaymentsPage() {
  const [settings, setSettings] = useState<PaymentMethodSetting[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    void listAdminPaymentSettings().then(setSettings).catch((loadError: unknown) => setError(getLoadError(loadError))).finally(() => setIsLoading(false));
  }, []);

  return (
    <section>
      <p className="mb-1 text-[10px] font-semibold uppercase text-sage">Configuration</p><h1 className="display-title text-[38px] leading-none">Payment details</h1>
      <p className="mt-3 text-xs leading-5 text-[#766a60]">Only enabled methods and their configured details are visible to customers. No account data is prefilled.</p>
      {error && <p className="mt-5 text-sm text-berry" role="alert">{error}</p>}
      {isLoading ? <p className="py-8 text-sm text-[#766a60]">Loading payment settings…</p> : settings.map((setting) => <PaymentMethodSettingsCard key={setting.method} setting={setting} />)}
    </section>
  );
}
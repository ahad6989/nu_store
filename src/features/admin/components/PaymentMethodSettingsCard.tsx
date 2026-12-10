import { useState } from 'react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Textarea from '../../../components/ui/Textarea';
import { getPaymentMethodLabel, savePaymentSetting } from '../../../services/paymentSettingsService';
import type { PaymentMethodSetting } from '../../../types/paymentSettings';

interface PaymentMethodSettingsCardProps {
  setting: PaymentMethodSetting;
}

export default function PaymentMethodSettingsCard({ setting }: PaymentMethodSettingsCardProps) {
  const [draft, setDraft] = useState(setting);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const hasRequiredDetails = Boolean(draft.accountTitle.trim() && (draft.accountNumber.trim() || draft.iban.trim()) && draft.instructions.trim());

  function update<K extends keyof PaymentMethodSetting>(key: K, value: PaymentMethodSetting[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setNotice('');
    setIsSaving(true);
    try {
      await savePaymentSetting(draft);
      setNotice('Payment details saved.');
    } catch { setError('Could not save payment details.'); } finally { setIsSaving(false); }
  }

  return (
    <form className="grid gap-4 border-b border-[#ded8ce] py-6" onSubmit={submit}>
      <div className="flex items-center justify-between gap-4"><h2 className="display-title text-[25px]">{getPaymentMethodLabel(draft.method)}</h2><label className="flex items-center gap-2 text-xs font-semibold"><input checked={draft.isEnabled} onChange={(event) => update('isEnabled', event.target.checked)} type="checkbox" />Enabled</label></div>
      <label className="grid gap-2 text-xs font-semibold">Account title<Input onChange={(event) => update('accountTitle', event.target.value)} value={draft.accountTitle} /></label>
      <div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-2 text-xs font-semibold">Account or wallet number<Input onChange={(event) => update('accountNumber', event.target.value)} value={draft.accountNumber} /></label><label className="grid gap-2 text-xs font-semibold">IBAN<Input onChange={(event) => update('iban', event.target.value)} value={draft.iban} /></label></div>
      <label className="grid gap-2 text-xs font-semibold">Instructions<Textarea onChange={(event) => update('instructions', event.target.value)} rows={3} value={draft.instructions} /></label>
      {draft.isEnabled && !hasRequiredDetails && <p className="text-xs text-[#795144]">Add an account title, an account number or IBAN, and instructions before enabling this method.</p>}
      {error && <p className="text-xs text-berry" role="alert">{error}</p>}{notice && <p className="text-xs text-sage" role="status">{notice}</p>}
      <Button className="w-full sm:w-auto" disabled={isSaving || (draft.isEnabled && !hasRequiredDetails)} type="submit">{isSaving ? 'Saving…' : 'Save settings'}</Button>
    </form>
  );
}
import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { PaymentMethod } from '../../../types/order';
import type { PaymentMethodSetting } from '../../../types/paymentSettings';

interface PaymentInstructionsProps {
  method: PaymentMethod;
  setting?: PaymentMethodSetting;
}

function CopyDetailButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function copyValue() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return <button aria-label={copied ? 'Copied' : 'Copy payment detail'} className="focus-ring inline-flex min-h-8 items-center gap-1 text-[11px] text-sage" onClick={() => void copyValue()} type="button">{copied ? <Check size={13} /> : <Copy size={13} />}{copied ? 'Copied' : 'Copy'}</button>;
}

export default function PaymentInstructions({ method, setting }: PaymentInstructionsProps) {
  if (method === 'cash_on_delivery') {
    return <p className="rounded-sm bg-[#eee8dd] p-4 text-xs leading-5 text-[#51463e]">Pay cash when your order arrives. No advance payment is required.</p>;
  }

  if (!setting) return null;
  const details = [
    { label: 'Account title', value: setting.accountTitle },
    { label: 'Account number', value: setting.accountNumber },
    { label: 'IBAN', value: setting.iban },
  ].filter((detail) => detail.value);
  return (
    <section aria-live="polite" className="rounded-sm border border-[#d9c9b9] bg-[#f1ece3] p-4">
      <h3 className="text-xs font-semibold">{method === 'bank_transfer' ? 'Bank transfer' : method === 'jazzcash' ? 'JazzCash' : 'Easypaisa'}</h3>
      <dl className="mt-3 grid gap-2">
        {details.map((detail) => (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs" key={detail.label}>
            <dt className="text-[#766a60]">{detail.label}</dt><dd className="flex items-center gap-3 font-medium">{detail.value}<CopyDetailButton value={detail.value} /></dd>
          </div>
        ))}
      </dl>
      {setting.instructions && <p className="mt-3 border-t border-[#d9c9b9] pt-3 text-[11px] leading-5 text-[#795144]">{setting.instructions}</p>}
    </section>
  );
}
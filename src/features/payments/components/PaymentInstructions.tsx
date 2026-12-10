import { paymentInstructions, paymentPlaceholderNotice } from '../../../config/payments';
import type { PaymentMethod } from '../../../types/order';

interface PaymentInstructionsProps {
  method: PaymentMethod;
}

export default function PaymentInstructions({ method }: PaymentInstructionsProps) {
  if (method === 'cash_on_delivery') {
    return <p className="rounded-sm bg-[#eee8dd] p-4 text-xs leading-5 text-[#51463e]">Pay cash when your order arrives. No advance payment is required.</p>;
  }

  const instructions = paymentInstructions[method];
  return (
    <section aria-live="polite" className="rounded-sm border border-[#d9c9b9] bg-[#f1ece3] p-4">
      <h3 className="text-xs font-semibold">{instructions.title}</h3>
      <dl className="mt-3 grid gap-2">
        {instructions.details.map((detail) => (
          <div className="flex flex-wrap justify-between gap-2 text-xs" key={detail.label}>
            <dt className="text-[#766a60]">{detail.label}</dt><dd className="font-medium">{detail.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 border-t border-[#d9c9b9] pt-3 text-[11px] leading-5 text-[#795144]">{paymentPlaceholderNotice}</p>
    </section>
  );
}
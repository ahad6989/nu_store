import { paymentMethods } from '../../../config/payments';
import type { PaymentMethod } from '../../../types/order';

interface PaymentMethodSelectorProps {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
}

export default function PaymentMethodSelector({ value, onChange }: PaymentMethodSelectorProps) {
  return (
    <fieldset>
      <legend className="mb-3 text-xs font-semibold">Payment method</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {paymentMethods.map((method) => (
          <label className={`focus-within:ring-2 focus-within:ring-berry flex cursor-pointer gap-3 rounded-sm border p-3 ${value === method.id ? 'border-ink bg-[#eee8dd]' : 'border-[#d6cec3] bg-[#fbf9f5]'}`} key={method.id}>
            <input checked={value === method.id} className="mt-1 accent-[#281e1a]" name="paymentMethod" onChange={() => onChange(method.id)} type="radio" value={method.id} />
            <span>
              <span className="block text-xs font-semibold">{method.label}</span>
              <span className="mt-1 block text-[11px] leading-4 text-[#766a60]">{method.description}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
import Card from '../../../components/ui/Card';
import { formatCurrency } from '../../../lib/formatCurrency';
import type { CartItem } from '../../../types/cart';

interface CheckoutSummaryProps {
  items: CartItem[];
  subtotal: number;
  deliveryFee: number | null;
  total: number;
}

export default function CheckoutSummary({ items, subtotal, deliveryFee, total }: CheckoutSummaryProps) {
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="display-title text-[28px]">Order summary</h2>
      <div className="mt-4 divide-y divide-[#e2dcd2] border-y border-[#e2dcd2]">
        {items.map((item) => (
          <div className="flex justify-between gap-4 py-3 text-xs" key={`${item.product.id}-${item.packSize}`}>
            <span className="leading-5">{item.product.name}<br /><span className="text-[#766a60]">{item.packSize}-piece box × {item.quantity}</span></span>
            <span className="shrink-0 font-medium">{formatCurrency(item.product.packPrices[item.packSize] * item.quantity)}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-2 text-xs">
        <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
        <div className="flex justify-between"><span>Delivery</span><span>{deliveryFee === null ? 'Set area to calculate' : formatCurrency(deliveryFee)}</span></div>
      </div>
      <div className="mt-3 flex justify-between border-t border-[#e2dcd2] pt-3 text-sm font-semibold"><span>Total</span><span>{formatCurrency(total)}</span></div>
      {deliveryFee === null && <p className="mt-2 text-[11px] text-[#766a60]">Delivery pricing has not been configured or no area is selected.</p>}
    </Card>
  );
}
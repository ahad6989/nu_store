import Card from '../../../components/ui/Card';
import { formatCurrency } from '../../../lib/formatCurrency';
import type { CartItem } from '../../../types/cart';

interface CheckoutSummaryProps {
  items: CartItem[];
  total: number;
}

export default function CheckoutSummary({ items, total }: CheckoutSummaryProps) {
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
      <div className="mt-4 flex justify-between text-sm font-semibold"><span>Total</span><span>{formatCurrency(total)}</span></div>
      <p className="mt-2 text-[11px] text-[#766a60]">No delivery charge is added.</p>
      <p className="mt-2 text-[10px] text-[#8b7f74]">Sample prices shown.</p>
    </Card>
  );
}
import { Minus, Plus, Trash2 } from 'lucide-react';
import type { CartItem } from '../../../types/cart';
import { formatCurrency } from '../../../lib/formatCurrency';
import { useCart } from '../hooks/useCart';

interface CartItemRowProps {
  item: CartItem;
}

export default function CartItemRow({ item }: CartItemRowProps) {
  const { removeItem, setQuantity } = useCart();
  const unitPrice = item.product.packPrices[item.packSize];
  return (
    <article className="grid grid-cols-[84px_1fr] gap-4 border-b border-[#e2dcd2] py-5 sm:grid-cols-[112px_1fr_auto] sm:gap-6">
      <img alt={item.product.imageAlt} className="product-image aspect-square h-[84px] w-[84px] object-cover sm:h-28 sm:w-28" src={item.product.imageUrl} />
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-sage">{item.product.chocolateType} chocolate · {item.product.flavour}</p>
        <h2 className="display-title mt-1 text-[23px] leading-tight">{item.packSize}-piece box</h2>
        <p className="mt-1 text-xs text-[#766a60]">Sample price · {formatCurrency(unitPrice)} each</p>
        <div className="mt-4 flex items-center gap-3">
          <button aria-label="Decrease quantity" className="focus-ring inline-flex h-9 w-9 items-center justify-center border border-[#d6cec3]" onClick={() => setQuantity(item.product.id, item.packSize, item.quantity - 1)} type="button"><Minus size={14} /></button>
          <span aria-live="polite" className="min-w-4 text-center text-sm">{item.quantity}</span>
          <button aria-label="Increase quantity" className="focus-ring inline-flex h-9 w-9 items-center justify-center border border-[#d6cec3]" onClick={() => setQuantity(item.product.id, item.packSize, item.quantity + 1)} type="button"><Plus size={14} /></button>
          <button aria-label={`Remove ${item.product.flavour} box`} className="focus-ring ml-1 inline-flex h-9 w-9 items-center justify-center text-[#8a7770] hover:text-berry" onClick={() => removeItem(item.product.id, item.packSize)} type="button"><Trash2 size={16} /></button>
        </div>
      </div>
      <p className="col-start-2 text-sm font-semibold sm:col-start-auto sm:pt-1">{formatCurrency(unitPrice * item.quantity)}</p>
    </article>
  );
}
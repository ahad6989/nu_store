import { formatCurrency } from './formatCurrency';
import type { CartItem } from '../types/cart';

export function buildWhatsAppMessage(items: CartItem[]): string {
  const lines = items.map(({ product, packSize, quantity }) =>
    `- ${product.name}: ${packSize} pieces x ${quantity} · ${formatCurrency(product.packPrices[packSize] * quantity)}`,
  );
  return [
    'I need more info!',
    '',
    'I’m interested in:',
    ...lines,
  ].join('\n');
}

export function buildWhatsAppUrl(items: CartItem[], phoneNumber: string): string {
  return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(buildWhatsAppMessage(items))}`;
}
import { whatsappConfig } from '../config/whatsapp';
import { formatCurrency } from './formatCurrency';
import type { Order } from '../types/order';

export function buildWhatsAppMessage(order: Order): string {
  const lines = order.items.map((item) =>
    `- ${item.productName}: ${item.packSize} pieces x ${item.quantity} · ${formatCurrency(item.unitPrice * item.quantity)}`,
  );
  return [
    `Hello nü, I’d like to order (reference ${order.orderNumber}):`,
    ...lines,
    `Total: ${formatCurrency(order.total)}`,
  ].join('\n');
}

export function buildWhatsAppUrl(order: Order): string {
  const phoneNumber = whatsappConfig.phoneNumber.replace(/\D/g, '');
  return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(buildWhatsAppMessage(order))}`;
}
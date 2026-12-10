import { useState } from 'react';
import { useCart } from '../../cart/hooks/useCart';
import { saveOrder } from '../../../services/orderService';
import { buildWhatsAppUrl } from '../../../lib/whatsappMessage';
import type { DeliveryCity } from '../../../types/order';

export function useWhatsAppOrder(deliveryCity: DeliveryCity, deliveryAreaId: string) {
  const { items, clearCart } = useCart();
  const [isPreparing, setIsPreparing] = useState(false);
  const [error, setError] = useState('');

  async function orderOnWhatsApp() {
    if (items.length === 0 || !deliveryAreaId || isPreparing) return;
    setError('');
    setIsPreparing(true);
    try {
      const order = await saveOrder({
        customer: null,
        deliveryCity,
        deliveryAreaId,
        cartItems: items,
        source: 'whatsapp',
        status: 'Unconfirmed',
        paymentMethod: null,
      });
      const whatsappUrl = buildWhatsAppUrl(order);
      clearCart();
      window.location.assign(whatsappUrl);
    } catch {
      setError('We couldn’t prepare your WhatsApp order. Your cart is unchanged. Please try again.');
      setIsPreparing(false);
    }
  }

  return { orderOnWhatsApp, isPreparing, error };
}
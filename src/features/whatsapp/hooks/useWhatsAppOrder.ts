import { useState } from 'react';
import { useCart } from '../../cart/hooks/useCart';
import { buildWhatsAppUrl } from '../../../lib/whatsappMessage';

export function useWhatsAppOrder(phoneNumber: string) {
  const { items } = useCart();
  const [isPreparing, setIsPreparing] = useState(false);
  const [error, setError] = useState('');

  async function orderOnWhatsApp() {
    if (items.length === 0 || !phoneNumber || isPreparing) return;
    setError('');
    setIsPreparing(true);
    try {
      const whatsappUrl = buildWhatsAppUrl(items, phoneNumber);
      window.location.assign(whatsappUrl);
    } catch {
      setError('We couldn’t prepare your WhatsApp order. Your cart is unchanged. Please try again.');
      setIsPreparing(false);
    }
  }

  return { orderOnWhatsApp, isPreparing, error };
}
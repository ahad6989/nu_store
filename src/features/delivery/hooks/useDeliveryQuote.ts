import { useEffect, useState } from 'react';
import { quoteDelivery } from '../../../services/deliveryService';
import type { DeliveryQuote } from '../../../types/delivery';

export function useDeliveryQuote(areaId: string) {
  const [quote, setQuote] = useState<DeliveryQuote | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setQuote(null);
    setError('');
    if (!areaId) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    quoteDelivery(areaId).then((result) => {
      if (active) setQuote(result);
    }).catch((quoteError: unknown) => {
      if (active) setError(quoteError instanceof Error ? quoteError.message : 'Delivery quote unavailable.');
    }).finally(() => {
      if (active) setIsLoading(false);
    });
    return () => { active = false; };
  }, [areaId]);

  return { quote, isLoading, error };
}
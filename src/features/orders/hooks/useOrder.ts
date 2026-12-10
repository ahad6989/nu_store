import { useEffect, useState } from 'react';
import { getOrderByNumber } from '../../../services/orderService';
import type { Order } from '../../../types/order';

export function useOrder(orderNumber: string | undefined) {
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!orderNumber) {
      setOrder(null);
      setIsLoading(false);
      return;
    }
    getOrderByNumber(orderNumber).then((result) => {
      if (active) setOrder(result);
    }).finally(() => {
      if (active) setIsLoading(false);
    });
    return () => { active = false; };
  }, [orderNumber]);

  return { order, isLoading };
}
import { requireSupabase } from '../lib/supabaseClient';
import type { CreateOrderInput, OrderCreationResult } from '../types/order';

export async function saveOrder(input: CreateOrderInput): Promise<OrderCreationResult> {
  if (input.cartItems.length === 0) throw new Error('Cannot save an empty order.');
  const { data, error } = await requireSupabase().rpc('create_order', {
    p_customer: {
      ...(input.customer ?? {}),
      city: input.deliveryCity,
      areaId: input.deliveryAreaId,
    },
    p_items: input.cartItems.map(({ product, packSize, quantity }) => ({
      productId: product.id,
      packSize,
      quantity,
    })),
    p_source: input.source,
    p_payment_method: input.paymentMethod,
  });
  if (error) throw error;
  if (!data || typeof data !== 'object') throw new Error('Supabase returned an invalid order confirmation.');
  return data as unknown as OrderCreationResult;
}
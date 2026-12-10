import { requireSupabase } from '../lib/supabaseClient';
import type { Order, OrderLineItem, OrderStatus, PaymentMethod, PaymentStatus } from '../types/order';

interface AdminOrderRow {
  id: string;
  display_id: number;
  order_number: string;
  customer_name: string | null;
  customer_phone: string | null;
  address: string | null;
  city: string | null;
  notes: string;
  subtotal: number | string;
  delivery_fee: number | string;
  delivery_area_id: string | null;
  delivery_area_name: string;
  delivery_distance_km: number | string;
  total: number | string;
  source: Order['source'];
  status: OrderStatus;
  payment_method: PaymentMethod | null;
  payment_status: PaymentStatus;
  payments: { proof_path: string | null }[];
  created_at: string;
  order_items: {
    product_id: string | null;
    product_name: string;
    chocolate_type: string;
    flavour: string;
    pack_size: OrderLineItem['packSize'];
    quantity: number;
    unit_price: number | string;
  }[];
}

function mapOrder(row: AdminOrderRow): Order {
  const customer = row.customer_name && row.customer_phone && row.address && row.city
    ? {
      name: row.customer_name,
      phone: row.customer_phone,
      address: row.address,
      city: row.city as NonNullable<Order['customer']>['city'],
      notes: row.notes,
    }
    : null;
  return {
    id: row.id,
    displayId: row.display_id,
    orderNumber: row.order_number,
    customer,
    items: row.order_items.map((item) => ({
      productId: item.product_id,
      productName: item.product_name,
      chocolateType: item.chocolate_type,
      flavour: item.flavour,
      packSize: item.pack_size,
      quantity: item.quantity,
      unitPrice: Number(item.unit_price),
    })),
    subtotal: Number(row.subtotal),
    deliveryFee: Number(row.delivery_fee),
    deliveryAreaId: row.delivery_area_id,
    deliveryArea: row.delivery_area_name,
    deliveryCity: row.city as Order['deliveryCity'],
    deliveryDistanceKm: Number(row.delivery_distance_km),
    total: Number(row.total),
    source: row.source,
    status: row.status,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    paymentProofPath: row.payments[0]?.proof_path ?? null,
    createdAt: row.created_at,
  };
}

const orderColumns = 'id,display_id,order_number,customer_name,customer_phone,address,city,notes,subtotal,delivery_fee,delivery_area_id,delivery_area_name,delivery_distance_km,total,source,status,payment_method,payment_status,created_at,order_items(product_id,product_name,chocolate_type,flavour,pack_size,quantity,unit_price),payments(proof_path)';

export async function listAdminOrders(): Promise<Order[]> {
  const { data, error } = await requireSupabase().from('orders').select(orderColumns).order('created_at', { ascending: false });
  if (error) throw error;
  return (data as unknown as AdminOrderRow[]).map(mapOrder);
}

export async function getAdminOrder(id: string): Promise<Order | null> {
  const { data, error } = await requireSupabase().from('orders').select(orderColumns).eq('id', id).maybeSingle();
  if (error) throw error;
  return data ? mapOrder(data as unknown as AdminOrderRow) : null;
}

export async function updateAdminOrder(
  id: string,
  updates: { status?: OrderStatus; paymentStatus?: PaymentStatus },
): Promise<void> {
  const { error } = await requireSupabase().rpc('admin_update_order_status', {
    p_order_id: id,
    p_status: updates.status ?? null,
    p_payment_status: updates.paymentStatus ?? null,
  });
  if (error) throw error;
}
import type { deliveryCities } from '../config/delivery';
import type { CartItem } from './cart';
import type { PackSize } from './product';

export type DeliveryCity = (typeof deliveryCities)[number];
export type PaymentMethod = 'cash_on_delivery' | 'bank_transfer' | 'jazzcash' | 'easypaisa';
export type OrderSource = 'website' | 'whatsapp';
export type OrderStatus = 'Unconfirmed' | 'New' | 'Confirmed' | 'Out for delivery' | 'Delivered' | 'Cancelled';
export type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Refunded';

export interface OrderCustomer {
  name: string;
  phone: string;
  address: string;
  city: DeliveryCity;
  notes: string;
}

export interface OrderLineItem {
  productId: string | null;
  productName: string;
  chocolateType: string;
  flavour: string;
  packSize: PackSize;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  displayId: number;
  orderNumber: string;
  customer: OrderCustomer | null;
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number;
  deliveryAreaId: string | null;
  deliveryArea: string;
  deliveryCity: DeliveryCity | null;
  deliveryDistanceKm: number;
  total: number;
  source: OrderSource;
  status: OrderStatus;
  paymentMethod: PaymentMethod | null;
  paymentStatus: PaymentStatus;
  paymentProofPath: string | null;
  createdAt: string;
}

export type OrderCreationResult = Pick<Order, 'displayId' | 'orderNumber' | 'items' | 'subtotal' | 'deliveryFee' | 'deliveryAreaId' | 'deliveryArea' | 'deliveryCity' | 'deliveryDistanceKm' | 'total' | 'source' | 'status' | 'paymentMethod' | 'paymentStatus' | 'createdAt'>;

export interface CreateOrderInput {
  customer: OrderCustomer | null;
  deliveryCity: DeliveryCity;
  deliveryAreaId: string;
  cartItems: CartItem[];
  source: OrderSource;
  status: OrderStatus;
  paymentMethod: PaymentMethod | null;
  paymentProofPath?: string | null;
}
import type { deliveryCities } from '../config/delivery';
import type { CartItem } from './cart';
import type { PackSize } from './product';

export type DeliveryCity = (typeof deliveryCities)[number];
export type PaymentMethod = 'cash_on_delivery' | 'bank_transfer' | 'jazzcash' | 'easypaisa';
export type OrderSource = 'website' | 'whatsapp';
export type OrderStatus = 'New' | 'Unconfirmed';

export interface OrderCustomer {
  name: string;
  phone: string;
  address: string;
  city: DeliveryCity;
  notes: string;
}

export interface OrderLineItem {
  productId: string;
  productName: string;
  chocolateType: string;
  flavour: string;
  packSize: PackSize;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  orderNumber: string;
  customer: OrderCustomer | null;
  items: OrderLineItem[];
  total: number;
  source: OrderSource;
  status: OrderStatus;
  paymentMethod: PaymentMethod | null;
  paymentStatus: 'Pending';
  createdAt: string;
}

export interface CreateOrderInput {
  customer: OrderCustomer | null;
  cartItems: CartItem[];
  source: OrderSource;
  status: OrderStatus;
  paymentMethod: PaymentMethod | null;
}
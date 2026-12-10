import type { OrderStatus, PaymentStatus } from '../types/order';

export const orderStatuses: OrderStatus[] = [
  'Unconfirmed', 'New', 'Confirmed', 'Out for delivery', 'Delivered', 'Cancelled',
];

export const paymentStatuses: PaymentStatus[] = ['Pending', 'Paid', 'Failed', 'Refunded'];
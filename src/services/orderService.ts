import type { CreateOrderInput, Order, OrderLineItem } from '../types/order';

const storageKey = 'nu-store-orders';

function readOrders(): Order[] {
  const storedOrders = localStorage.getItem(storageKey);
  if (!storedOrders) return [];
  try {
    const parsed: unknown = JSON.parse(storedOrders);
    return Array.isArray(parsed) ? parsed as Order[] : [];
  } catch {
    return [];
  }
}

function makeOrderNumber(): string {
  const timePart = Date.now().toString(36).toUpperCase();
  const randomPart = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `NU-${timePart}-${randomPart}`;
}

export async function saveOrder(input: CreateOrderInput): Promise<Order> {
  if (input.cartItems.length === 0) throw new Error('Cannot save an empty order.');

  const items: OrderLineItem[] = input.cartItems.map(({ product, packSize, quantity }) => ({
    productId: product.id,
    productName: product.name,
    chocolateType: product.chocolateType,
    flavour: product.flavour,
    packSize,
    quantity,
    unitPrice: product.packPrices[packSize],
  }));
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const order: Order = {
    orderNumber: makeOrderNumber(),
    customer: input.customer,
    items,
    total,
    source: input.source,
    status: input.status,
    paymentMethod: input.paymentMethod,
    paymentStatus: 'Pending',
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(storageKey, JSON.stringify([...readOrders(), order]));
  return order;
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | null> {
  return readOrders().find((order) => order.orderNumber === orderNumber) ?? null;
}

export async function listOrders(): Promise<Order[]> {
  return readOrders();
}
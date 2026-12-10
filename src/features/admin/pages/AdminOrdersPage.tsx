import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listAdminOrders } from '../../../services/adminOrderService';
import type { Order } from '../../../types/order';
import { formatCurrency } from '../../../lib/formatCurrency';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    void listAdminOrders().then(setOrders).catch(() => setError('Could not load orders. Check your admin access.')).finally(() => setIsLoading(false));
  }, []);

  return (
    <section>
      <p className="mb-1 text-[10px] font-semibold uppercase text-sage">Fulfilment</p>
      <h1 className="display-title text-[38px] leading-none">Orders</h1>
      {error && <p className="mt-6 text-sm text-berry" role="alert">{error}</p>}
      {isLoading ? <p className="py-10 text-sm text-[#766a60]">Loading orders…</p> : orders.length === 0 && !error ? <p className="py-10 text-sm text-[#766a60]">No orders yet.</p> : (
        <div className="mt-6 divide-y divide-[#e2dcd2] border-y border-[#e2dcd2]">
          {orders.map((order) => (
            <Link className="focus-ring grid gap-2 py-4 sm:grid-cols-[1fr_auto_auto] sm:items-center sm:gap-6" key={order.id} to={`/admin/orders/${order.id}`}>
              <span><span className="block text-sm font-semibold">{order.orderNumber}</span><span className="mt-1 block text-xs text-[#766a60]">{order.customer?.name ?? 'WhatsApp order'} · {order.source}</span></span>
              <span className="text-xs">{order.status} · {order.paymentStatus}</span>
              <span className="text-sm font-semibold">{formatCurrency(order.total)}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
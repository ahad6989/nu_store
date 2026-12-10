import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download } from 'lucide-react';
import Button from '../../../components/ui/Button';
import { listAdminOrders } from '../../../services/adminOrderService';
import { downloadSharedOrderHistory } from '../../../services/orderHistoryService';
import type { Order } from '../../../types/order';
import { formatCurrency } from '../../../lib/formatCurrency';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [exportError, setExportError] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  async function exportHistory() {
    setIsExporting(true);
    setExportError('');
    try {
      await downloadSharedOrderHistory();
    } catch {
      setExportError('Could not update or download order history.xlsx. Deploy the sync-order-history Edge Function and verify admin access.');
    } finally {
      setIsExporting(false);
    }
  }

  useEffect(() => {
    void listAdminOrders().then(setOrders).catch(() => setError('Could not load orders. Check your admin access.')).finally(() => setIsLoading(false));
  }, []);

  return (
    <section>
      <p className="mb-1 text-[10px] font-semibold uppercase text-sage">Fulfilment</p>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="display-title text-[38px] leading-none">Orders</h1>
        <Button className="min-h-10 px-3 text-xs" disabled={isExporting} onClick={() => void exportHistory()} variant="secondary"><Download size={15} />{isExporting ? 'Updating…' : 'Download order history.xlsx'}</Button>
      </div>
      {error && <p className="mt-6 text-sm text-berry" role="alert">{error}</p>}
      {exportError && <p className="mt-3 text-sm text-berry" role="alert">{exportError}</p>}
      {isLoading ? <p className="py-10 text-sm text-[#766a60]">Loading orders…</p> : orders.length === 0 && !error ? <p className="py-10 text-sm text-[#766a60]">No orders yet.</p> : (
        <div className="mt-6 divide-y divide-[#e2dcd2] border-y border-[#e2dcd2]">
          {orders.map((order) => (
            <Link className="focus-ring grid gap-2 py-4 sm:grid-cols-[1fr_auto_auto] sm:items-center sm:gap-6" key={order.id} to={`/admin/orders/${order.id}`}>
              <span><span className="block text-sm font-semibold">Order #{order.displayId}</span><span className="mt-1 block text-xs text-[#766a60]">{order.orderNumber} · {order.customer?.name ?? 'WhatsApp order'} · {order.source}</span></span>
              <span className="text-xs">{order.status} · {order.paymentStatus}</span>
              <span className="text-sm font-semibold">{formatCurrency(order.total)}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
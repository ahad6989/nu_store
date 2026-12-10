import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import { orderStatuses, paymentStatuses } from '../../../config/orderStatuses';
import { getAdminOrder, updateAdminOrder } from '../../../services/adminOrderService';
import type { Order, OrderStatus, PaymentStatus } from '../../../types/order';
import { formatCurrency } from '../../../lib/formatCurrency';
import { getPaymentProofSignedUrl } from '../../../services/paymentProofService';

export default function AdminOrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState<OrderStatus>('New');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Pending');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [proofUrl, setProofUrl] = useState('');

  useEffect(() => {
    if (!id) return;
    void getAdminOrder(id).then(async (result) => {
      setOrder(result);
      if (result) {
        setStatus(result.status);
        setPaymentStatus(result.paymentStatus);
        if (result.paymentProofPath) setProofUrl(await getPaymentProofSignedUrl(result.paymentProofPath));
      }
    }).catch(() => setError('Could not load this order.')).finally(() => setIsLoading(false));
  }, [id]);

  async function saveStatuses() {
    if (!id) return;
    setIsSaving(true);
    setError('');
    setNotice('');
    try {
      await updateAdminOrder(id, { status, paymentStatus });
      setNotice('Order status saved.');
    } catch {
      setError('Could not save order status.');
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) return <p className="py-12 text-sm text-[#766a60]">Loading order…</p>;
  if (!order) return <section><p className="text-sm text-berry">{error || 'Order not found.'}</p><Link className="mt-4 inline-block underline" to="/admin/orders">Back to orders</Link></section>;

  return (
    <section>
      <Link className="text-xs text-[#766a60] underline" to="/admin/orders">Orders</Link>
      <h1 className="display-title mt-3 text-[38px] leading-none">Order #{order.displayId}</h1>
      <p className="mt-2 text-xs text-[#766a60]">Reference: {order.orderNumber}</p>
      <p className="mt-2 text-xs text-[#766a60]">{order.source} order · {new Date(order.createdAt).toLocaleString()}</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="grid content-start gap-6">
          <section><h2 className="text-xs font-semibold">Customer</h2><div className="mt-2 text-sm leading-6 text-[#62564e]">{order.customer ? <>{order.customer.name}<br />{order.customer.phone}<br />{order.customer.address}<br />{order.customer.city}<br />{order.customer.notes && `Notes: ${order.customer.notes}`}</> : 'WhatsApp customer details will be confirmed by the owner.'}</div></section>
          <section><h2 className="text-xs font-semibold">Items</h2><div className="mt-2 divide-y divide-[#e2dcd2] border-y border-[#e2dcd2]">{order.items.map((item, index) => <div className="flex justify-between gap-4 py-3 text-xs" key={`${item.productId}-${index}`}><span>{item.productName}<br /><span className="text-[#766a60]">{item.packSize}-piece box × {item.quantity}</span></span><strong>{formatCurrency(item.unitPrice * item.quantity)}</strong></div>)}</div>
            <div className="mt-4 grid gap-2 text-xs"><p className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></p><p className="flex justify-between"><span>Delivery: {order.deliveryArea || 'Area unavailable'}{order.deliveryCity ? `, ${order.deliveryCity}` : ''} {order.deliveryDistanceKm ? `(${order.deliveryDistanceKm} km)` : ''}</span><span>{formatCurrency(order.deliveryFee)}</span></p></div>
            <p className="mt-3 flex justify-between border-t border-[#ded7cd] pt-3 text-sm font-semibold"><span>Total</span><span>{formatCurrency(order.total)}</span></p></section>
          <section className="grid gap-4 border-t border-[#ded8ce] pt-5 sm:grid-cols-2">
            <label className="grid gap-2 text-xs font-semibold">Order status<select className="focus-ring min-h-11 rounded-sm border border-[#d6cec3] bg-paper px-3 text-sm font-normal" onChange={(event) => setStatus(event.target.value as OrderStatus)} value={status}>{orderStatuses.map((value) => <option key={value}>{value}</option>)}</select></label>
            <label className="grid gap-2 text-xs font-semibold">Payment status<select className="focus-ring min-h-11 rounded-sm border border-[#d6cec3] bg-paper px-3 text-sm font-normal" onChange={(event) => setPaymentStatus(event.target.value as PaymentStatus)} value={paymentStatus}>{paymentStatuses.map((value) => <option key={value}>{value}</option>)}</select></label>
            <div className="sm:col-span-2"><Button disabled={isSaving} onClick={() => void saveStatuses()}>{isSaving ? 'Saving…' : 'Save statuses'}</Button></div>
            {notice && <p className="text-xs text-sage" role="status">{notice}</p>}{error && <p className="text-xs text-berry" role="alert">{error}</p>}
          </section>
        </div>
        <aside className="h-fit rounded-sm border border-[#e2dcd2] bg-paper p-5 text-xs leading-6"><p><strong>Payment method:</strong> {order.paymentMethod ?? 'To be confirmed'}</p><p><strong>Payment status:</strong> {order.paymentStatus}</p><p><strong>Source:</strong> {order.source}</p>{order.paymentProofPath && <p className="mt-3 border-t border-[#e2dcd2] pt-3"><strong>Payment screenshot:</strong><br />{proofUrl ? <a className="focus-ring mt-1 inline-block underline" href={proofUrl} rel="noreferrer" target="_blank">View uploaded screenshot</a> : 'Loading secure link…'}</p>}</aside>
      </div>
    </section>
  );
}
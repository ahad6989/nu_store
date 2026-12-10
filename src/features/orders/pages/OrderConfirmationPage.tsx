import { Check } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import PaymentInstructions from '../../payments/components/PaymentInstructions';
import { formatCurrency } from '../../../lib/formatCurrency';
import { useOrder } from '../hooks/useOrder';

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const { order, isLoading } = useOrder(orderNumber);

  if (isLoading) return <p className="page-shell py-16 text-sm text-[#766a60]">Loading order...</p>;
  if (!order) return <section className="page-shell py-16"><h1 className="display-title text-[40px]">Order not found</h1><Link className="mt-5 inline-block" to="/">Return to the collection</Link></section>;

  return (
    <section className="page-shell max-w-3xl pb-16 pt-12 md:pt-20">
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#e6eadf] text-sage"><Check size={22} /></div>
      <p className="mb-2 text-[10px] font-semibold uppercase text-sage">Order received</p>
      <h1 className="display-title text-[48px] leading-none">Thank you, {order.customer?.name ?? 'your order is saved'}.</h1>
      <p className="mt-4 text-sm leading-6 text-[#766a60]">Your order number is <strong className="text-ink">{order.orderNumber}</strong>.</p>
      <div className="mt-8 flex justify-between border-y border-[#ded7cd] py-4 text-sm">
        <span>Total <span className="text-[#8b7f74]">(sample prices)</span></span><strong>{formatCurrency(order.total)}</strong>
      </div>
      {order.paymentMethod && <div className="mt-6"><PaymentInstructions method={order.paymentMethod} /></div>}
      <Link className="mt-8 inline-block" to="/"><Button>Return to the collection</Button></Link>
    </section>
  );
}
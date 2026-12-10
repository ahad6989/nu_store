import { Check } from 'lucide-react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Button from '../../../components/ui/Button';
import PaymentInstructions from '../../payments/components/PaymentInstructions';
import { formatCurrency } from '../../../lib/formatCurrency';
import type { PaymentMethod } from '../../../types/order';
import { listEnabledPaymentSettings } from '../../../services/paymentSettingsService';
import type { PaymentMethodSetting } from '../../../types/paymentSettings';

interface ConfirmationState {
  orderHistorySyncFailed?: boolean;
  displayId?: number;
  orderNumber?: string;
  subtotal?: number;
  deliveryFee?: number;
  deliveryArea?: string;
  deliveryCity?: string;
  deliveryDistanceKm?: number;
  total?: number;
}

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const receipt = location.state as ConfirmationState | null;
  const [paymentSettings, setPaymentSettings] = useState<PaymentMethodSetting[]>([]);
  const paymentParam = searchParams.get('payment');
  const paymentMethod = ['cash_on_delivery', 'bank_transfer', 'jazzcash', 'easypaisa'].includes(paymentParam ?? '') ? paymentParam as PaymentMethod : null;

  useEffect(() => {
    if (!paymentMethod || paymentMethod === 'cash_on_delivery') return;
    void listEnabledPaymentSettings().then(setPaymentSettings).catch(() => setPaymentSettings([]));
  }, [paymentMethod]);

  if (!orderNumber) return <section className="page-shell py-16"><h1 className="display-title text-[40px]">Order number missing</h1><Link className="mt-5 inline-block" to="/">Return to the collection</Link></section>;

  return (
    <section className="page-shell max-w-3xl pb-16 pt-12 md:pt-20">
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#e6eadf] text-sage"><Check size={22} /></div>
      <p className="mb-2 text-[10px] font-semibold uppercase text-sage">Order received</p>
      <h1 className="display-title text-[48px] leading-none">Thank you. Your order is saved.</h1>
      <p className="mt-4 text-sm leading-6 text-[#766a60]">Your order ID is <strong className="text-ink">#{receipt?.displayId ?? orderNumber}</strong>{receipt?.displayId && receipt.orderNumber ? <> · Reference: <strong className="text-ink">{receipt.orderNumber}</strong></> : null}.</p>
      {typeof receipt?.total === 'number' && <div className="mt-8 grid gap-2 border-y border-[#ded7cd] py-4 text-sm">
        {typeof receipt.subtotal === 'number' && <p className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(receipt.subtotal)}</span></p>}
        {typeof receipt.deliveryFee === 'number' && <p className="flex justify-between"><span>Delivery: {receipt.deliveryArea}, {receipt.deliveryCity} ({receipt.deliveryDistanceKm} km)</span><span>{formatCurrency(receipt.deliveryFee)}</span></p>}
        <p className="flex justify-between font-semibold"><span>Total</span><strong>{formatCurrency(receipt.total)}</strong></p>
      </div>}
      {paymentMethod && <div className="mt-6"><PaymentInstructions method={paymentMethod} setting={paymentSettings.find((setting) => setting.method === paymentMethod)} /></div>}
      {receipt?.orderHistorySyncFailed && <p className="mt-6 text-xs leading-5 text-[#795144]" role="status">Your order is saved, but the shared Excel history could not be refreshed. The store admin can retry it from the Orders page.</p>}
      <Link className="mt-8 inline-block" to="/"><Button>Return to the collection</Button></Link>
    </section>
  );
}
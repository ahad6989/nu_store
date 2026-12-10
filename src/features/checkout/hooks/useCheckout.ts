import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { deliveryCities } from '../../../config/delivery';
import { useCart } from '../../cart/hooks/useCart';
import { saveOrder } from '../../../services/orderService';
import type { DeliveryCity, OrderCustomer, PaymentMethod } from '../../../types/order';
import { isValidPakistaniMobile, mobileNumberError } from '../../../lib/validatePakistaniMobile';
import { listEnabledPaymentSettings } from '../../../services/paymentSettingsService';
import type { PaymentMethodSetting } from '../../../types/paymentSettings';
import { uploadPaymentProof } from '../../../services/paymentProofService';
import { syncOrderHistory } from '../../../services/orderHistoryService';

export interface CheckoutValues {
  name: string;
  phone: string;
  address: string;
  city: DeliveryCity;
  areaId: string;
  notes: string;
}

type CheckoutErrors = Partial<Record<keyof CheckoutValues | 'paymentProof', string>>;

const initialValues: CheckoutValues = { name: '', phone: '', address: '', city: 'Islamabad', areaId: '', notes: '' };

export function useCheckout() {
  const navigate = useNavigate();
  const { items, clearCart } = useCart();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash_on_delivery');
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [enabledTransfers, setEnabledTransfers] = useState<PaymentMethodSetting[]>([]);
  const [paymentSettingsError, setPaymentSettingsError] = useState('');

  useEffect(() => {
    let active = true;
    listEnabledPaymentSettings().then((settings) => {
      if (active) setEnabledTransfers(settings);
    }).catch((loadError: unknown) => {
      const details = loadError && typeof loadError === 'object' ? loadError as { code?: string; message?: string } : {};
      const message = details.code === 'PGRST205' || details.message?.includes('payment_method_settings')
        ? 'Transfer methods are unavailable until the delivery and payment migration is applied.'
        : 'Payment methods could not be loaded. Cash on delivery remains available.';
      if (active) setPaymentSettingsError(message);
    });
    return () => { active = false; };
  }, []);

  function updateField(field: keyof CheckoutValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function changePaymentMethod(method: PaymentMethod) {
    setPaymentMethod(method);
    setErrors((current) => ({ ...current, paymentProof: undefined }));
    if (method === 'cash_on_delivery') setPaymentProofFile(null);
  }

  function changePaymentProof(file: File | null) {
    setPaymentProofFile(file);
    setErrors((current) => ({ ...current, paymentProof: undefined }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: CheckoutErrors = {};
    if (!values.name.trim()) nextErrors.name = 'Enter your name.';
    if (!isValidPakistaniMobile(values.phone)) nextErrors.phone = mobileNumberError;
    if (!values.address.trim()) nextErrors.address = 'Enter your delivery address.';
    if (!deliveryCities.includes(values.city)) nextErrors.city = 'Choose Islamabad or Rawalpindi.';
    if (!values.areaId) nextErrors.areaId = 'Choose a delivery area.';
    if (paymentMethod !== 'cash_on_delivery' && !paymentProofFile) {
      nextErrors.paymentProof = 'Upload your payment screenshot before placing this order.';
    }
    setErrors(nextErrors);
    setSubmitError('');

    if (Object.keys(nextErrors).length > 0) return;
    if (items.length === 0) {
      setSubmitError('Your cart is empty. Add a product before placing an order.');
      return;
    }

    const city = deliveryCities.find((availableCity) => availableCity === values.city);
    if (!city || !values.areaId) return;
    const customer: OrderCustomer = { ...values, name: values.name.trim(), city };

    setIsSubmitting(true);
    try {
      const paymentProofPath = paymentProofFile && paymentMethod !== 'cash_on_delivery'
        ? await uploadPaymentProof(paymentProofFile)
        : null;
      const order = await saveOrder({
        customer,
        deliveryCity: city,
        deliveryAreaId: values.areaId,
        cartItems: items,
        source: 'website',
        status: 'New',
        paymentMethod,
        paymentProofPath,
      });
      let orderHistorySyncFailed = false;
      try {
        await syncOrderHistory(order.orderNumber, customer.phone);
      } catch {
        orderHistorySyncFailed = true;
      }
      clearCart();
      navigate(`/orders/${order.orderNumber}?payment=${paymentMethod}`, {
        state: {
          displayId: order.displayId,
          orderNumber: order.orderNumber,
          orderHistorySyncFailed,
          subtotal: order.subtotal,
          deliveryFee: order.deliveryFee,
          deliveryArea: order.deliveryArea,
          deliveryCity: order.deliveryCity,
          deliveryDistanceKm: order.deliveryDistanceKm,
          total: order.total,
        },
      });
    } catch (orderError: unknown) {
      const details = orderError && typeof orderError === 'object' ? orderError as { code?: string; message?: string } : {};
      const message = details.code === 'PGRST202' || details.message?.includes('create_order_with_payment_proof')
        ? 'Payment screenshot setup is missing. Apply supabase/migrations/20261213000000_payment_proofs.sql.'
        : orderError instanceof Error ? orderError.message : 'We couldn’t save your order. Your cart is unchanged.';
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return { values, errors, paymentMethod, setPaymentMethod: changePaymentMethod, paymentProofFile, setPaymentProofFile: changePaymentProof, isSubmitting, submitError, updateField, submit, enabledTransfers, paymentSettingsError };
}
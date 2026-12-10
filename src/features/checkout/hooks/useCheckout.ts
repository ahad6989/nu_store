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

export interface CheckoutValues {
  name: string;
  phone: string;
  address: string;
  city: DeliveryCity;
  areaId: string;
  notes: string;
}

type CheckoutErrors = Partial<Record<keyof CheckoutValues, string>>;

const initialValues: CheckoutValues = { name: '', phone: '', address: '', city: 'Islamabad', areaId: '', notes: '' };

export function useCheckout() {
  const navigate = useNavigate();
  const { items, clearCart } = useCart();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash_on_delivery');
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

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: CheckoutErrors = {};
    if (!values.name.trim()) nextErrors.name = 'Enter your name.';
    if (!isValidPakistaniMobile(values.phone)) nextErrors.phone = mobileNumberError;
    if (!values.address.trim()) nextErrors.address = 'Enter your delivery address.';
    if (!deliveryCities.includes(values.city)) nextErrors.city = 'Choose Islamabad or Rawalpindi.';
    if (!values.areaId) nextErrors.areaId = 'Choose a delivery area.';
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
      const order = await saveOrder({
        customer,
        deliveryCity: city,
        deliveryAreaId: values.areaId,
        cartItems: items,
        source: 'website',
        status: 'New',
        paymentMethod,
      });
      clearCart();
      navigate(`/orders/${order.orderNumber}?payment=${paymentMethod}`, {
        state: {
          subtotal: order.subtotal,
          deliveryFee: order.deliveryFee,
          deliveryArea: order.deliveryArea,
          deliveryCity: order.deliveryCity,
          deliveryDistanceKm: order.deliveryDistanceKm,
          total: order.total,
        },
      });
    } catch {
      setSubmitError('We couldn’t save your order. Please try again; your cart is unchanged.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return { values, errors, paymentMethod, setPaymentMethod, isSubmitting, submitError, updateField, submit, enabledTransfers, paymentSettingsError };
}
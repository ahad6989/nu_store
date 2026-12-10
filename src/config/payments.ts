import type { PaymentMethod } from '../types/order';
import type { PaymentMethodSetting, TransferPaymentMethod } from '../types/paymentSettings';

export const cashOnDeliveryMethod = { id: 'cash_on_delivery' as const, label: 'Cash on delivery', description: 'Pay when your order arrives.' };

export const transferMethodOptions: Record<TransferPaymentMethod, { label: string; description: string }> = {
  bank_transfer: { label: 'Bank transfer', description: 'Transfer to the configured bank account.' },
  jazzcash: { label: 'JazzCash', description: 'Pay using the configured JazzCash details.' },
  easypaisa: { label: 'Easypaisa', description: 'Pay using the configured Easypaisa details.' },
};

export const availablePaymentMethods: { id: PaymentMethod; label: string; description: string }[] = [
  cashOnDeliveryMethod,
  ...Object.entries(transferMethodOptions).map(([id, option]) => ({ id: id as TransferPaymentMethod, ...option })),
];

export function paymentMethodOption(setting: PaymentMethodSetting) {
  return { id: setting.method, ...transferMethodOptions[setting.method] };
}

/*
 * Payment account data is managed in Supabase. Do not add account numbers or
 * other live payment details to this config module.
 */
export const paymentMethods = availablePaymentMethods;
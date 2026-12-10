import type { PaymentMethod } from '../types/order';

export const paymentMethods: { id: PaymentMethod; label: string; description: string }[] = [
  { id: 'cash_on_delivery', label: 'Cash on delivery', description: 'Pay when your order arrives.' },
  { id: 'bank_transfer', label: 'Bank transfer', description: 'Transfer to our bank account.' },
  { id: 'jazzcash', label: 'JazzCash', description: 'Pay using your JazzCash wallet.' },
  { id: 'easypaisa', label: 'Easypaisa', description: 'Pay using your Easypaisa wallet.' },
];

type TransferMethod = Exclude<PaymentMethod, 'cash_on_delivery'>;

export const paymentInstructions: Record<TransferMethod, { title: string; details: { label: string; value: string }[] }> = {
  bank_transfer: {
    title: 'Bank transfer details',
    details: [
      { label: 'Bank', value: 'Example Bank (placeholder)' },
      { label: 'Account title', value: 'nü Store (placeholder)' },
      { label: 'Account number', value: '0000000000 (placeholder)' },
    ],
  },
  jazzcash: {
    title: 'JazzCash details',
    details: [
      { label: 'Account name', value: 'nü Store (placeholder)' },
      { label: 'Mobile number', value: '03XX-XXXXXXX (placeholder)' },
    ],
  },
  easypaisa: {
    title: 'Easypaisa details',
    details: [
      { label: 'Account name', value: 'nü Store (placeholder)' },
      { label: 'Mobile number', value: '03XX-XXXXXXX (placeholder)' },
    ],
  },
};

export const paymentPlaceholderNotice = 'Placeholder payment details. Replace these before accepting transfers.';
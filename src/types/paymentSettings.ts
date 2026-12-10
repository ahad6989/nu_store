import type { PaymentMethod } from './order';

export type TransferPaymentMethod = Exclude<PaymentMethod, 'cash_on_delivery'>;

export interface PaymentMethodSetting {
  method: TransferPaymentMethod;
  isEnabled: boolean;
  accountTitle: string;
  accountNumber: string;
  iban: string;
  instructions: string;
}
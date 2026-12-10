import { requireSupabase } from '../lib/supabaseClient';
import type { PaymentMethodSetting, TransferPaymentMethod } from '../types/paymentSettings';

interface PaymentMethodSettingRow {
  method: TransferPaymentMethod;
  is_enabled: boolean;
  account_title: string;
  account_number: string | null;
  iban: string | null;
  instructions: string;
}

function mapSetting(row: PaymentMethodSettingRow): PaymentMethodSetting {
  return {
    method: row.method,
    isEnabled: row.is_enabled,
    accountTitle: row.account_title,
    accountNumber: row.account_number ?? '',
    iban: row.iban ?? '',
    instructions: row.instructions,
  };
}

export async function listEnabledPaymentSettings(): Promise<PaymentMethodSetting[]> {
  const { data, error } = await requireSupabase().from('payment_method_settings')
    .select('method,is_enabled,account_title,account_number,iban,instructions')
    .eq('is_enabled', true);
  if (error) throw error;
  return (data as unknown as PaymentMethodSettingRow[]).map(mapSetting);
}

export async function listAdminPaymentSettings(): Promise<PaymentMethodSetting[]> {
  const { data, error } = await requireSupabase().from('payment_method_settings')
    .select('method,is_enabled,account_title,account_number,iban,instructions')
    .order('method');
  if (error) throw error;
  return (data as unknown as PaymentMethodSettingRow[]).map(mapSetting);
}

export async function savePaymentSetting(setting: PaymentMethodSetting): Promise<void> {
  const { error } = await requireSupabase().from('payment_method_settings').update({
    is_enabled: setting.isEnabled,
    account_title: setting.accountTitle.trim(),
    account_number: setting.accountNumber.trim() || null,
    iban: setting.iban.trim() || null,
    instructions: setting.instructions.trim(),
  }).eq('method', setting.method);
  if (error) throw error;
}

export function getPaymentMethodLabel(method: TransferPaymentMethod): string {
  const labels: Record<TransferPaymentMethod, string> = {
    bank_transfer: 'Bank transfer',
    jazzcash: 'JazzCash',
    easypaisa: 'Easypaisa',
  };
  return labels[method];
}
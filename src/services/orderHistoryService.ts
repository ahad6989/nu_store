import { requireSupabase } from '../lib/supabaseClient';

export async function syncOrderHistory(orderNumber: string, phone: string): Promise<void> {
  const { error } = await requireSupabase().functions.invoke('sync-order-history', {
    body: { orderNumber, phone },
  });
  if (error) throw error;
}

export async function downloadSharedOrderHistory(): Promise<void> {
  const { data, error } = await requireSupabase().functions.invoke('sync-order-history', { body: {} });
  if (error) throw error;
  const result = data as { signedUrl?: string } | null;
  if (!result?.signedUrl) throw new Error('Workbook download link was not returned.');

  const link = document.createElement('a');
  link.href = result.signedUrl;
  link.download = 'order history.xlsx';
  document.body.append(link);
  link.click();
  link.remove();
}
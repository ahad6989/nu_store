import { requireSupabase } from '../lib/supabaseClient';

const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maxFileSize = 5 * 1024 * 1024;

export async function uploadPaymentProof(file: File): Promise<string> {
  if (!allowedTypes.includes(file.type)) throw new Error('Choose a JPG, PNG, or WebP screenshot.');
  if (file.size > maxFileSize) throw new Error('Payment screenshots must be 5 MB or smaller.');

  const extension = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1];
  const path = `pending/${crypto.randomUUID()}.${extension}`;
  const { error } = await requireSupabase().storage.from('payment-proofs').upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
  return path;
}

export async function getPaymentProofSignedUrl(path: string): Promise<string> {
  const { data, error } = await requireSupabase().storage.from('payment-proofs').createSignedUrl(path, 300);
  if (error) throw error;
  return data.signedUrl;
}
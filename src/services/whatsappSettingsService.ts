import { requireSupabase } from '../lib/supabaseClient';
import { normalizeWhatsAppPhone } from '../lib/normalizeWhatsAppPhone';
import type { WhatsAppSettings } from '../types/whatsappSettings';

interface WhatsAppSettingsRow {
  phone_number: string;
  is_enabled: boolean;
}

function mapSettings(row: WhatsAppSettingsRow): WhatsAppSettings {
  return { phoneNumber: row.phone_number, isEnabled: row.is_enabled };
}

export async function getPublicWhatsAppSettings(): Promise<WhatsAppSettings | null> {
  const { data, error } = await requireSupabase().from('whatsapp_settings')
    .select('phone_number,is_enabled')
    .eq('is_enabled', true)
    .maybeSingle();
  if (error) throw error;
  return data ? mapSettings(data as WhatsAppSettingsRow) : null;
}

export async function getAdminWhatsAppSettings(): Promise<WhatsAppSettings> {
  const { data, error } = await requireSupabase().from('whatsapp_settings')
    .select('phone_number,is_enabled')
    .eq('singleton', true)
    .single();
  if (error) throw error;
  return mapSettings(data as WhatsAppSettingsRow);
}

export async function saveWhatsAppSettings(phoneNumber: string, isEnabled: boolean): Promise<void> {
  const normalizedPhone = phoneNumber.trim() ? normalizeWhatsAppPhone(phoneNumber) : '';
  if (isEnabled && !normalizedPhone) throw new Error('Enter a WhatsApp number before enabling the button.');
  const { error } = await requireSupabase().from('whatsapp_settings').update({
    phone_number: normalizedPhone,
    is_enabled: isEnabled,
  }).eq('singleton', true);
  if (error) throw error;
}
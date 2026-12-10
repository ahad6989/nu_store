import type { Session } from '@supabase/supabase-js';
import { requireSupabase } from '../lib/supabaseClient';

export interface AdminAccess {
  session: Session | null;
  isAdmin: boolean;
}

export async function signInAdmin(email: string, password: string): Promise<void> {
  const { error } = await requireSupabase().auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signOutAdmin(): Promise<void> {
  const { error } = await requireSupabase().auth.signOut();
  if (error) throw error;
}

export async function getAdminAccess(session?: Session | null): Promise<AdminAccess> {
  const client = requireSupabase();
  let currentSession = session;
  if (currentSession === undefined) {
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    currentSession = data.session;
  }
  if (!currentSession) return { session: null, isAdmin: false };

  const { data, error } = await client.rpc('is_admin');
  if (error) throw error;
  return { session: currentSession, isAdmin: data === true };
}
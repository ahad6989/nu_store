import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { getAdminAccess } from '../../../services/adminAuthService';
import { supabase } from '../../../lib/supabaseClient';

export function useAdminAccess() {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!supabase) {
      setError('Supabase is not configured. Add the project URL and public key to .env.local.');
      setIsLoading(false);
      return;
    }

    async function checkAccess(nextSession: Session | null) {
      setSession(nextSession);
      setIsLoading(Boolean(nextSession));
      setError('');
      if (!nextSession) {
        setIsAdmin(false);
        setIsLoading(false);
        return;
      }
      try {
        const access = await getAdminAccess(nextSession);
        if (active) setIsAdmin(access.isAdmin);
      } catch {
        if (active) {
          setIsAdmin(false);
          setError('Could not verify admin access. Check the Supabase project and migration.');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (sessionError) throw sessionError;
      return checkAccess(data.session);
    }).catch(() => {
      if (active) {
        setError('Could not read the Supabase session.');
        setIsLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void Promise.resolve().then(() => checkAccess(nextSession));
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return { session, isAdmin, isLoading, error };
}
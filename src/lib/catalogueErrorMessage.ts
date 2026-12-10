export function catalogueErrorMessage(error: unknown): string {
  const details = error && typeof error === 'object'
    ? error as { code?: string; message?: string }
    : {};
  const message = details.message ?? (error instanceof Error ? error.message : '');

  if (message.includes('Supabase is not configured')) {
    return 'Supabase environment variables are missing from this deployment. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel, then redeploy.';
  }
  if (details.code === 'PGRST205' || message.includes('product_pack_prices') || message.includes('public.products')) {
    return 'The Supabase catalogue schema is missing or outdated. Apply the Phase 3 database migrations.';
  }
  if (error instanceof TypeError || message.toLowerCase().includes('fetch')) {
    return 'Could not connect to Supabase. Check the deployed URL, public key, and network.';
  }
  if (details.code) return `Catalogue request failed (${details.code}). Check Supabase API and RLS settings.`;
  return 'The catalogue could not be loaded. Check the Vercel and Supabase deployment settings.';
}
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import Input from '../../../components/ui/Input';
import { signInAdmin } from '../../../services/adminAuthService';
import { useAdminAccess } from '../hooks/useAdminAccess';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { session, isAdmin, isLoading: checkingSession, error: accessError } = useAdminAccess();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (checkingSession) return <p className="page-shell py-16 text-sm text-[#766a60]">Checking admin access…</p>;
  if (session && isAdmin) return <Navigate replace to="/admin/products" />;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await signInAdmin(email.trim(), password);
      const destination = (location.state as { from?: string } | null)?.from ?? '/admin/products';
      navigate(destination, { replace: true });
    } catch {
      setError('Sign-in failed. Check your credentials and that this account is allowlisted as the store admin.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="page-shell grid min-h-[80vh] place-items-center py-12">
      <Card className="w-full max-w-md p-6 sm:p-8">
        <p className="mb-2 text-[10px] font-semibold uppercase text-sage">Private access</p>
        <h1 className="display-title text-[38px] leading-none">Store admin</h1>
        <p className="mt-3 text-sm leading-6 text-[#766a60]">Sign in with the account created for the store owner.</p>
        {accessError && <p className="mt-4 text-xs leading-5 text-berry" role="alert">{accessError}</p>}
        <form className="mt-7 grid gap-5" onSubmit={submit}>
          <label className="grid gap-2 text-xs font-semibold" htmlFor="admin-email">Email<Input autoComplete="username" id="admin-email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} /></label>
          <label className="grid gap-2 text-xs font-semibold" htmlFor="admin-password">Password<Input autoComplete="current-password" id="admin-password" onChange={(event) => setPassword(event.target.value)} required type="password" value={password} /></label>
          {error && <p className="text-xs leading-5 text-berry" role="alert">{error}</p>}
          <Button disabled={isSubmitting} type="submit">{isSubmitting ? 'Signing in…' : 'Sign in'}</Button>
        </form>
      </Card>
    </main>
  );
}
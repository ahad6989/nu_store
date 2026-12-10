import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import { signOutAdmin } from '../../../services/adminAuthService';
import { useAdminAccess } from '../hooks/useAdminAccess';

export default function RequireAdmin() {
  const location = useLocation();
  const { session, isAdmin, isLoading, error } = useAdminAccess();

  if (isLoading) return <p className="page-shell py-16 text-sm text-[#766a60]">Checking admin access…</p>;
  if (!session) return <Navigate replace state={{ from: location.pathname }} to="/admin/login" />;
  if (error || !isAdmin) {
    return (
      <section className="page-shell max-w-xl py-16">
        <h1 className="display-title text-[40px]">Admin access required</h1>
        <p className="mt-3 text-sm leading-6 text-[#766a60]">{error || 'This account is not authorized to manage the store.'}</p>
        <Button className="mt-6" onClick={() => void signOutAdmin()} variant="secondary">Sign out</Button>
      </section>
    );
  }
  return <Outlet />;
}
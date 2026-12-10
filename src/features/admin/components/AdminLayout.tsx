import { CreditCard, LogOut, MapPinned, MessageCircle, Package, ShoppingCart } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import { signOutAdmin } from '../../../services/adminAuthService';
import { useAdminAccess } from '../hooks/useAdminAccess';

const navigation = [
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/delivery', label: 'Delivery', icon: MapPinned },
  { to: '/admin/payments', label: 'Payment details', icon: CreditCard },
  { to: '/admin/whatsapp', label: 'WhatsApp', icon: MessageCircle },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const { session } = useAdminAccess();

  async function handleSignOut() {
    await signOutAdmin();
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-[#f3f1ec] text-ink">
      <header className="border-b border-[#ded8ce] bg-paper">
        <div className="page-shell flex min-h-[68px] items-center justify-between gap-4">
          <div><p className="display-title text-[26px] leading-none">nü <span className="font-sans text-xs">· Store admin</span></p></div>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-[220px] truncate text-xs text-[#766a60] sm:block">{session?.user.email}</span>
            <Button className="min-h-10 px-3" onClick={() => void handleSignOut()} variant="secondary"><LogOut size={15} /><span className="hidden sm:inline">Sign out</span></Button>
          </div>
        </div>
      </header>
      <div className="page-shell grid gap-6 py-6 md:grid-cols-[190px_1fr] md:gap-10 md:py-10">
        <nav aria-label="Admin" className="flex gap-2 border-b border-[#ded8ce] pb-4 md:flex-col md:border-b-0 md:pb-0">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink className={({ isActive }) => `focus-ring inline-flex min-h-11 items-center gap-2 rounded-sm px-3 text-sm ${isActive ? 'bg-ink text-paper' : 'text-[#62564e] hover:bg-[#e9e5dd]'}`} key={to} to={to}>
              <Icon size={17} strokeWidth={1.7} />{label}
            </NavLink>
          ))}
        </nav>
        <main className="min-w-0"><Outlet /></main>
      </div>
    </div>
  );
}
import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { brand } from '../config/brand';
import { useCart } from '../features/cart/hooks/useCart';

export default function SiteHeader() {
  const { itemCount } = useCart();
  return (
    <header className="border-b border-[#e5dfd5]">
      <div className="page-shell flex h-[76px] items-center justify-between">
        <Link aria-label={`${brand.name} home`} className="display-title text-[42px] leading-none" to="/">{brand.name}</Link>
        <p className="hidden text-xs text-[#766a60] md:block">{brand.tagline}</p>
        <Link aria-label={`Cart, ${itemCount} items`} className="focus-ring relative inline-flex min-h-11 min-w-11 items-center justify-center" to="/cart">
          <ShoppingBag aria-hidden="true" size={21} strokeWidth={1.6} />
          <span className="ml-2 text-sm">Cart <span className="text-[#7a6e63">({itemCount})</span></span>
        </Link>
      </div>
    </header>
  );
}
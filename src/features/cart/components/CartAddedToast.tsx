import { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';

export default function CartAddedToast() {
  const { lastAddedProductName, clearAddedNotice } = useCart();

  useEffect(() => {
    if (!lastAddedProductName) return;
    const timer = window.setTimeout(clearAddedNotice, 3500);
    return () => window.clearTimeout(timer);
  }, [lastAddedProductName, clearAddedNotice]);

  if (!lastAddedProductName) return null;

  return (
    <div className="pointer-events-none fixed right-4 top-20 z-50 w-[min(360px,calc(100vw-32px))]" aria-live="polite" role="status">
      <div className="pointer-events-auto flex items-center gap-3 rounded-sm border border-[#d6cec3] bg-paper p-4 shadow-lg">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e6eadf] text-sage"><Check size={16} /></span>
        <div className="min-w-0 flex-1"><p className="text-[10px] font-semibold uppercase text-sage">Added to your bag</p><p className="mt-1 truncate text-sm">{lastAddedProductName}</p></div>
        <Link className="focus-ring shrink-0 text-xs font-semibold underline underline-offset-4" onClick={clearAddedNotice} to="/cart">View cart</Link>
        <button aria-label="Dismiss message" className="focus-ring inline-flex h-8 w-8 shrink-0 items-center justify-center text-[#766a60]" onClick={clearAddedNotice} type="button"><X size={15} /></button>
      </div>
    </div>
  );
}
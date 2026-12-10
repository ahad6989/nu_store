import { brand } from '../config/brand';
import { deliveryCities } from '../config/delivery';

export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-[#e5dfd5]">
      <div className="page-shell flex flex-col gap-3 py-8 text-xs text-[#766a60] sm:flex-row sm:items-center sm:justify-between">
        <span className="display-title text-2xl text-ink">{brand.name}</span>
        <span>{brand.tagline}</span>
        <span>{deliveryCities.join(' · ')}</span>
      </div>
    </footer>
  );
}
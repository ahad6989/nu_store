import { Outlet } from 'react-router-dom';
import SiteFooter from '../../components/SiteFooter';
import SiteHeader from '../../components/SiteHeader';

export default function StoreLayout() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="sample-notice px-4 py-2 text-center text-[11px] font-medium">Sample prices shown for preview · PKR</div>
      <SiteHeader />
      <main className="min-h-[65vh]"><Outlet /></main>
      <SiteFooter />
    </div>
  );
}
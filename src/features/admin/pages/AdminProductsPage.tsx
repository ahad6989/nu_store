import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import { listAdminProducts } from '../../../services/adminProductService';
import type { Product } from '../../../types/product';
import AdminProductRow from '../components/AdminProductRow';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  async function refresh() {
    setError('');
    try {
      setProducts(await listAdminProducts());
    } catch {
      setError('Could not load products. Check Supabase configuration and admin access.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => { void refresh(); }, []);

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="mb-1 text-[10px] font-semibold uppercase text-sage">Catalogue</p><h1 className="display-title text-[38px] leading-none">Products</h1></div>
        <Link to="/admin/products/new"><Button>Add product</Button></Link>
      </div>
      {error && <p className="mt-6 text-sm text-berry" role="alert">{error}</p>}
      {isLoading ? <p className="py-10 text-sm text-[#766a60]">Loading products…</p> : products.length === 0 && !error ? <p className="py-10 text-sm text-[#766a60]">No products yet. Add the first product to populate the store.</p> : <div className="mt-6">{products.map((product) => <AdminProductRow key={product.id} onRefresh={refresh} product={product} />)}</div>}
    </section>
  );
}
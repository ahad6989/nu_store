import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import { deleteAdminProduct, updateProductFlags } from '../../../services/adminProductService';
import type { Product } from '../../../types/product';

interface AdminProductRowProps {
  product: Product;
  onRefresh: () => Promise<void>;
}

export default function AdminProductRow({ product, onRefresh }: AdminProductRowProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');

  async function updateFlag(flags: { inStock?: boolean; visible?: boolean }) {
    setIsBusy(true);
    setError('');
    try {
      await updateProductFlags(product.id, flags);
      await onRefresh();
    } catch {
      setError('Could not update this product.');
    } finally {
      setIsBusy(false);
    }
  }

  async function removeProduct() {
    setIsBusy(true);
    try {
      await deleteAdminProduct(product.id);
      await onRefresh();
    } catch {
      setError('Could not delete this product.');
      setIsBusy(false);
    }
  }

  return (
    <article className="grid gap-3 border-b border-[#e2dcd2] py-4 sm:grid-cols-[1fr_auto] sm:items-center">
      <div className="flex min-w-0 items-center gap-3">
        {product.imageUrl && <img alt="" className="h-14 w-14 rounded-sm object-cover" src={product.imageUrl} />}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{product.name}</p>
          <p className="mt-1 text-xs text-[#766a60]">{product.chocolateType} · {product.flavour} · {product.inStock ? 'In stock' : 'Out of stock'} · {product.visible ? 'Visible' : 'Hidden'}</p>
          {error && <p className="mt-1 text-xs text-berry" role="alert">{error}</p>}
          {confirmDelete && <p className="mt-2 text-xs text-[#795144]">Delete permanently? <button className="ml-2 underline" onClick={() => setConfirmDelete(false)} type="button">Keep</button></p>}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 sm:justify-end">
        <Link className="focus-ring inline-flex min-h-9 items-center rounded-sm border border-[#d6cec3] px-3 text-xs" to={`/admin/products/${product.id}/edit`}>Edit</Link>
        <Button className="min-h-9 px-3 text-xs" disabled={isBusy} onClick={() => void updateFlag({ inStock: !product.inStock })} variant="secondary">{product.inStock ? 'Mark out of stock' : 'Mark in stock'}</Button>
        <Button className="min-h-9 px-3 text-xs" disabled={isBusy} onClick={() => void updateFlag({ visible: !product.visible })} variant="secondary">{product.visible ? 'Hide' : 'Show'}</Button>
        {confirmDelete
          ? <Button className="min-h-9 px-3 text-xs" disabled={isBusy} onClick={() => void removeProduct()}>Delete product</Button>
          : <Button className="min-h-9 px-3 text-xs" disabled={isBusy} onClick={() => setConfirmDelete(true)} variant="quiet">Delete</Button>}
      </div>
    </article>
  );
}
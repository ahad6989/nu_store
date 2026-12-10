import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteProductImages, getAdminProduct, saveAdminProduct, setProductImages, uploadProductImage } from '../../../services/adminProductService';
import type { AdminProductInput } from '../../../services/adminProductService';
import type { Product } from '../../../types/product';
import AdminProductForm from '../components/AdminProductForm';

export default function AdminProductEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!id) return;
    void getAdminProduct(id).then((result) => {
      if (!result) setLoadError('Product not found.');
      setProduct(result);
    }).catch(() => setLoadError('Could not load product details.')).finally(() => setIsLoading(false));
  }, [id]);

  async function save(input: AdminProductInput, files: File[]) {
    const saved = await saveAdminProduct(input);
    const uploaded = await Promise.all(files.map((file) => uploadProductImage(saved.id, file)));
    const images = [...input.images, ...uploaded];
    if (files.length > 0 || images.length !== product?.images.length) {
      await setProductImages(saved.id, images);
      const removed = product?.images.filter((image) => !images.some((candidate) => candidate.path === image.path)).map((image) => image.path) ?? [];
      if (removed.length > 0) await deleteProductImages(removed);
    }
    navigate(`/admin/products/${saved.id}/edit`, { replace: true });
    setProduct({ ...saved, images, imageUrl: images[0]?.url ?? '', imageAlt: images[0]?.alt ?? saved.name });
  }

  if (isLoading) return <p className="py-12 text-sm text-[#766a60]">Loading product…</p>;
  if (loadError) return <section><p className="text-sm text-berry">{loadError}</p><Link className="mt-4 inline-block underline" to="/admin/products">Back to products</Link></section>;

  return (
    <section>
      <Link className="text-xs text-[#766a60] underline" to="/admin/products">Products</Link>
      <h1 className="display-title mt-3 text-[38px] leading-none">{product ? 'Edit product' : 'Add product'}</h1>
      <AdminProductForm key={product?.id ?? 'new'} onSave={save} product={product} />
    </section>
  );
}
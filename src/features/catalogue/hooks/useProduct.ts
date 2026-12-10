import { useEffect, useState } from 'react';
import { getProductBySlug } from '../../../services/productService';
import type { Product } from '../../../types/product';

export function useProduct(slug: string | undefined) {
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError('');
    if (!slug) {
      setProduct(null);
      setIsLoading(false);
      return;
    }
    getProductBySlug(slug).then((result) => {
      if (active) setProduct(result);
    }).catch(() => {
      if (active) setError('The product is unavailable. Check your connection and Supabase setup.');
    }).finally(() => {
      if (active) setIsLoading(false);
    });
    return () => { active = false; };
  }, [slug]);

  return { product, isLoading, error };
}
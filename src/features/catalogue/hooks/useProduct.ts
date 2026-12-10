import { useEffect, useState } from 'react';
import { getProductBySlug } from '../../../services/productService';
import type { Product } from '../../../types/product';
import { catalogueErrorMessage } from '../../../lib/catalogueErrorMessage';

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
    }).catch((loadError: unknown) => {
      if (active) setError(catalogueErrorMessage(loadError));
    }).finally(() => {
      if (active) setIsLoading(false);
    });
    return () => { active = false; };
  }, [slug]);

  return { product, isLoading, error };
}
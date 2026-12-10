import { useEffect, useState } from 'react';
import { getProductBySlug } from '../../../services/productService';
import type { Product } from '../../../types/product';

export function useProduct(slug: string | undefined) {
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    if (!slug) {
      setProduct(null);
      setIsLoading(false);
      return;
    }
    getProductBySlug(slug).then((result) => {
      if (active) setProduct(result);
    }).finally(() => {
      if (active) setIsLoading(false);
    });
    return () => { active = false; };
  }, [slug]);

  return { product, isLoading };
}
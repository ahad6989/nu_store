import { useEffect, useState } from 'react';
import { listProducts } from '../../../services/productService';
import type { Product } from '../../../types/product';
import { catalogueErrorMessage } from '../../../lib/catalogueErrorMessage';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    listProducts().then((result) => {
      if (active) setProducts(result);
    }).catch((loadError: unknown) => {
      if (active) setError(catalogueErrorMessage(loadError));
    }).finally(() => {
      if (active) setIsLoading(false);
    });
    return () => { active = false; };
  }, []);

  return { products, isLoading, error };
}
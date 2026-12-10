import { useEffect, useState } from 'react';
import { listProducts } from '../../../services/productService';
import type { Product } from '../../../types/product';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    listProducts().then((result) => {
      if (active) setProducts(result);
    }).catch(() => {
      if (active) setError('The catalogue is unavailable. Check your connection and Supabase setup.');
    }).finally(() => {
      if (active) setIsLoading(false);
    });
    return () => { active = false; };
  }, []);

  return { products, isLoading, error };
}
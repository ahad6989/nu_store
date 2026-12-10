import { sampleProducts } from './sampleProducts';
import type { Product } from '../types/product';

export async function listProducts(): Promise<Product[]> {
  return sampleProducts.filter((product) => product.visible);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return sampleProducts.find((product) => product.visible && product.slug === slug) ?? null;
}
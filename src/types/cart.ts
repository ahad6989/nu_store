import type { PackSize, Product } from './product';

export interface CartItem {
  product: Product;
  packSize: PackSize;
  quantity: number;
}
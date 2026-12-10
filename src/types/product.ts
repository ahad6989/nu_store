import type { packSizes } from '../config/packSizes';

export type PackSize = (typeof packSizes)[number];
export type ChocolateType = 'Milk' | 'White' | 'Pink';
export type Flavour = 'Almond' | 'Pistachio' | 'Hazelnut';

export interface Product {
  id: string;
  slug: string;
  name: string;
  chocolateType: ChocolateType;
  flavour: Flavour;
  description: string;
  ingredients: string[];
  allergens: string[];
  imageUrl: string;
  imageAlt: string;
  packPrices: Record<PackSize, number>;
  inStock: boolean;
  visible: boolean;
}
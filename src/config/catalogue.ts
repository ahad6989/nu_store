import type { ChocolateType } from '../types/product';

export const catalogueFilters: { label: string; value: 'all' | ChocolateType }[] = [
  { label: 'All chocolates', value: 'all' },
  { label: 'Milk', value: 'Milk' },
  { label: 'White', value: 'White' },
  { label: 'Pink', value: 'Pink' },
];
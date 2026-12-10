import type { Product } from '../types/product';

const images = {
  milk: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85',
  white: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85',
  dark: 'https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=1200&q=85',
};

const flavours = [
  {
    flavour: 'Almond',
    slug: 'almond',
    ingredients: ['Dates', 'Milk chocolate', 'Almonds'],
    allergens: ['Milk', 'Almonds'],
    imageUrl: images.milk,
  },
  {
    flavour: 'Pistachio',
    slug: 'pistachio',
    ingredients: ['Dates', 'Milk chocolate', 'Pistachios'],
    allergens: ['Milk', 'Pistachios'],
    imageUrl: images.dark,
  },
  {
    flavour: 'Hazelnut',
    slug: 'hazelnut',
    ingredients: ['Dates', 'Milk chocolate', 'Hazelnuts'],
    allergens: ['Milk', 'Hazelnuts'],
    imageUrl: images.white,
  },
] as const;

const samplePrices = {
  Milk: { Almond: { 6: 1250, 12: 2350, 24: 4450 }, Pistachio: { 6: 1350, 12: 2550, 24: 4850 }, Hazelnut: { 6: 1300, 12: 2450, 24: 4650 } },
  White: { Almond: { 6: 1250, 12: 2350, 24: 4450 }, Pistachio: { 6: 1350, 12: 2550, 24: 4850 }, Hazelnut: { 6: 1300, 12: 2450, 24: 4650 } },
} as const;

export const sampleProducts: Product[] = (['Milk', 'White'] as const).flatMap((chocolateType) =>
  flavours.map((entry) => ({
    id: `${chocolateType.toLowerCase()}-${entry.slug}`,
    slug: `${chocolateType.toLowerCase()}-${entry.slug}`,
    name: `${chocolateType} Chocolate ${entry.flavour}`,
    chocolateType,
    flavour: entry.flavour,
    description: `A soft date with ${entry.flavour === 'Almond' ? 'an' : 'a'} ${entry.flavour.toLowerCase()} heart, finished in ${chocolateType.toLowerCase()} chocolate.`,
    ingredients: entry.ingredients.map((ingredient) => ingredient.replace('Milk chocolate', `${chocolateType} chocolate`)),
    allergens: entry.allergens.map((allergen) => chocolateType === 'White' && allergen === 'Milk' ? 'Milk' : allergen),
    imageUrl: chocolateType === 'White' ? images.white : entry.imageUrl,
    imageAlt: `${chocolateType} chocolate date with ${entry.flavour.toLowerCase()}`,
    packPrices: samplePrices[chocolateType][entry.flavour],
    inStock: true,
    visible: true,
  })),
);
import { packSizes } from '../config/packSizes';
import { requireSupabase } from '../lib/supabaseClient';
import type { PackSize, Product } from '../types/product';

export interface ProductRow {
  id: string;
  slug: string;
  name: string;
  chocolate_type: Product['chocolateType'];
  flavour: string;
  description: string;
  ingredients: string[];
  allergens: string[];
  image_paths: string[];
  is_in_stock: boolean;
  is_visible: boolean;
  product_pack_prices: { pack_size: PackSize; price: number | string }[];
}

export const productColumns = 'id,slug,name,chocolate_type,flavour,description,ingredients,allergens,image_paths,is_in_stock,is_visible,product_pack_prices(pack_size,price)';

export async function mapProductRow(row: ProductRow): Promise<Product> {
  const supabase = requireSupabase();
  const images = await Promise.all(row.image_paths.map(async (path) => {
    const { data, error } = await supabase.storage.from('product-images').createSignedUrl(path, 86400);
    if (error) throw error;
    return { path, url: data.signedUrl, alt: row.name };
  }));
  const packPrices = Object.fromEntries(row.product_pack_prices.map(({ pack_size, price }) => [pack_size, Number(price)])) as Record<PackSize, number>;
  for (const size of packSizes) packPrices[size] ??= 0;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    chocolateType: row.chocolate_type,
    flavour: row.flavour,
    description: row.description,
    ingredients: row.ingredients,
    allergens: row.allergens,
    imageUrl: images[0]?.url ?? '',
    imageAlt: images[0]?.alt ?? row.name,
    images,
    packPrices,
    inStock: row.is_in_stock,
    visible: row.is_visible,
  };
}

export async function listProducts(): Promise<Product[]> {
  const { data, error } = await requireSupabase()
    .from('products')
    .select(productColumns)
    .eq('is_visible', true)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return Promise.all((data as unknown as ProductRow[]).map(mapProductRow));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await requireSupabase()
    .from('products')
    .select(productColumns)
    .eq('slug', slug)
    .eq('is_visible', true)
    .maybeSingle();
  if (error) throw error;
  return data ? mapProductRow(data as unknown as ProductRow) : null;
}
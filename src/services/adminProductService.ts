import { packSizes } from '../config/packSizes';
import { requireSupabase } from '../lib/supabaseClient';
import type { PackSize, Product, ProductImage } from '../types/product';
import { mapProductRow, productColumns } from './productService';
import type { ProductRow } from './productService';

export interface AdminProductInput {
  id?: string;
  name: string;
  chocolateType: Product['chocolateType'];
  flavour: string;
  description: string;
  ingredients: string[];
  allergens: string[];
  packPrices: Record<PackSize, number>;
  inStock: boolean;
  visible: boolean;
  images: ProductImage[];
}

export async function listAdminProducts(): Promise<Product[]> {
  const { data, error } = await requireSupabase()
    .from('products')
    .select(productColumns)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return Promise.all((data as unknown as ProductRow[]).map(mapProductRow));
}

export async function getAdminProduct(id: string): Promise<Product | null> {
  const { data, error } = await requireSupabase()
    .from('products')
    .select(productColumns)
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data ? mapProductRow(data as unknown as ProductRow) : null;
}

export async function saveAdminProduct(input: AdminProductInput): Promise<Product> {
  const client = requireSupabase();
  const slug = `${input.chocolateType}-${input.flavour}-${input.name}`
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const { data, error } = await client.from('products').upsert({
    ...(input.id ? { id: input.id } : {}),
    slug,
    name: input.name.trim(),
    chocolate_type: input.chocolateType,
    flavour: input.flavour.trim(),
    description: input.description.trim(),
    ingredients: input.ingredients,
    allergens: input.allergens,
    image_paths: input.images.map((image) => image.path),
    is_in_stock: input.inStock,
    is_visible: input.visible,
  }).select('id').single();
  if (error) throw error;

  const prices = packSizes.map((packSize) => ({
    product_id: data.id,
    pack_size: packSize,
    price: input.packPrices[packSize],
  }));
  const { error: pricesError } = await client.from('product_pack_prices').upsert(prices);
  if (pricesError) throw pricesError;

  const product = await getAdminProduct(data.id);
  if (!product) throw new Error('Saved product could not be loaded.');
  return product;
}

export async function uploadProductImage(productId: string, file: File): Promise<ProductImage> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Choose a JPG, PNG, or WebP image.');
  }
  if (file.size > 5 * 1024 * 1024) throw new Error('Images must be 5 MB or smaller.');

  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, '-');
  const path = `${productId}/${crypto.randomUUID()}-${safeName}`;
  const { error } = await requireSupabase().storage.from('product-images').upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
  return { path, url: '', alt: file.name };
}

export async function setProductImages(productId: string, images: ProductImage[]): Promise<void> {
  const { error } = await requireSupabase().from('products')
    .update({ image_paths: images.map((image) => image.path) })
    .eq('id', productId);
  if (error) throw error;
}

export async function updateProductFlags(id: string, flags: { inStock?: boolean; visible?: boolean }): Promise<void> {
  const { error } = await requireSupabase().from('products').update({
    ...(flags.inStock === undefined ? {} : { is_in_stock: flags.inStock }),
    ...(flags.visible === undefined ? {} : { is_visible: flags.visible }),
  }).eq('id', id);
  if (error) throw error;
}

export async function deleteAdminProduct(id: string): Promise<void> {
  const client = requireSupabase();
  const { data, error: readError } = await client.from('products').select('image_paths').eq('id', id).single();
  if (readError) throw readError;
  const { error } = await client.from('products').delete().eq('id', id);
  if (error) throw error;
  if (data.image_paths.length > 0) {
    const { error: storageError } = await client.storage.from('product-images').remove(data.image_paths);
    if (storageError) throw storageError;
  }
}

export async function deleteProductImages(paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  const { error } = await requireSupabase().storage.from('product-images').remove(paths);
  if (error) throw error;
}
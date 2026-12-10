import { useState } from 'react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Textarea from '../../../components/ui/Textarea';
import type { AdminProductInput } from '../../../services/adminProductService';
import type { Product } from '../../../types/product';

interface AdminProductFormProps {
  product: Product | null;
  onSave: (input: AdminProductInput, files: File[]) => Promise<void>;
}

type Draft = Omit<AdminProductInput, 'packPrices' | 'ingredients' | 'allergens'> & {
  packPrices: { 6: string; 12: string; 24: string };
  ingredients: string;
  allergens: string;
};

export default function AdminProductForm({ product, onSave }: AdminProductFormProps) {
  const [draft, setDraft] = useState<Draft>({
    id: product?.id,
    name: product?.name ?? '',
    chocolateType: product?.chocolateType ?? 'Milk',
    flavour: product?.flavour ?? '',
    description: product?.description ?? '',
    ingredients: product?.ingredients.join('\n') ?? '',
    allergens: product?.allergens.join('\n') ?? '',
    packPrices: { 6: String(product?.packPrices[6] || ''), 12: String(product?.packPrices[12] || ''), 24: String(product?.packPrices[24] || '') },
    inStock: product?.inStock ?? true,
    visible: product?.visible ?? true,
    images: product?.images ?? [],
  });
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setIsSaving(true);
    try {
      await onSave({
        ...draft,
        ingredients: draft.ingredients.split('\n').map((item) => item.trim()).filter(Boolean),
        allergens: draft.allergens.split('\n').map((item) => item.trim()).filter(Boolean),
        packPrices: { 6: Number(draft.packPrices[6]), 12: Number(draft.packPrices[12]), 24: Number(draft.packPrices[24]) },
      }, files);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save product.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="mt-6 grid max-w-3xl gap-5" onSubmit={submit}>
      <label className="grid gap-2 text-xs font-semibold">Product name<Input onChange={(event) => update('name', event.target.value)} required value={draft.name} /></label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-xs font-semibold">Chocolate type<select className="focus-ring min-h-12 rounded-sm border border-[#d6cec3] bg-paper px-3 text-sm" onChange={(event) => update('chocolateType', event.target.value as Product['chocolateType'])} value={draft.chocolateType}><option>Milk</option><option>White</option><option>Pink</option></select></label>
        <label className="grid gap-2 text-xs font-semibold">Flavour<Input onChange={(event) => update('flavour', event.target.value)} required value={draft.flavour} /></label>
      </div>
      <label className="grid gap-2 text-xs font-semibold">Description<Textarea onChange={(event) => update('description', event.target.value)} required rows={3} value={draft.description} /></label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-xs font-semibold">Ingredients <span className="font-normal text-[#766a60]">One per line</span><Textarea onChange={(event) => update('ingredients', event.target.value)} rows={4} value={draft.ingredients} /></label>
        <label className="grid gap-2 text-xs font-semibold">Allergens <span className="font-normal text-[#766a60]">One per line</span><Textarea onChange={(event) => update('allergens', event.target.value)} rows={4} value={draft.allergens} /></label>
      </div>
      <fieldset className="grid gap-3">
        <legend className="text-xs font-semibold">Pack prices (PKR)</legend>
        <div className="grid grid-cols-3 gap-3">{([6, 12, 24] as const).map((size) => <label className="grid gap-2 text-xs" key={size}>{size} pieces<Input min="1" onChange={(event) => update('packPrices', { ...draft.packPrices, [size]: event.target.value })} required step="1" type="number" value={draft.packPrices[size]} /></label>)}</div>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex min-h-11 items-center gap-3 text-sm"><input checked={draft.inStock} onChange={(event) => update('inStock', event.target.checked)} type="checkbox" />In stock</label>
        <label className="flex min-h-11 items-center gap-3 text-sm"><input checked={draft.visible} onChange={(event) => update('visible', event.target.checked)} type="checkbox" />Visible in store</label>
      </div>
      <div className="grid gap-2">
        <label className="text-xs font-semibold" htmlFor="product-images">Product images <span className="font-normal text-[#766a60]">JPG, PNG or WebP, max 5 MB each</span></label>
        {draft.images.map((image) => <div className="flex items-center justify-between gap-3 text-xs" key={image.path}><span className="truncate">{image.path.split('/').pop()}</span><button className="focus-ring text-berry underline" onClick={() => update('images', draft.images.filter((candidate) => candidate.path !== image.path))} type="button">Remove</button></div>)}
        <Input accept="image/jpeg,image/png,image/webp" id="product-images" multiple onChange={(event) => setFiles(Array.from(event.target.files ?? []))} type="file" />
        {files.length > 0 && <p className="text-xs text-[#766a60]">{files.length} new image(s) selected</p>}
      </div>
      {error && <p className="text-sm text-berry" role="alert">{error}</p>}
      <Button className="w-full sm:w-auto" disabled={isSaving} type="submit">{isSaving ? 'Saving…' : 'Save product'}</Button>
    </form>
  );
}
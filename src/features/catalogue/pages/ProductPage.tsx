import { useState } from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { packSizes } from '../../../config/packSizes';
import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { useCart } from '../../cart/hooks/useCart';
import { useProduct } from '../hooks/useProduct';
import { formatCurrency } from '../../../lib/formatCurrency';

export default function ProductPage() {
  const { slug } = useParams();
  const { product, isLoading } = useProduct(slug);
  const { addItem } = useCart();
  const [selectedPack, setSelectedPack] = useState<(typeof packSizes)[number]>(packSizes[0]);

  if (isLoading) return <p className="page-shell py-16 text-sm text-[#766a60]">Loading product...</p>;
  if (!product) return <div className="page-shell py-16"><p className="mb-5">We couldn’t find that product.</p><Link className="text-sm underline underline-offset-4" to="/">Back to the collection</Link></div>;

  return (
    <section className="page-shell pb-16 pt-8 md:pt-12">
      <Link className="focus-ring mb-7 inline-flex items-center gap-2 text-xs text-[#766a60]" to="/"><ArrowLeft size={15} /> Collection</Link>
      <div className="grid gap-8 md:grid-cols-2 md:gap-16">
        <div className="product-image relative aspect-[4/4.2] overflow-hidden"><img alt={product.imageAlt} className="h-full w-full object-cover" src={product.imageUrl} /><Badge className="absolute left-4 top-4">Sample photo</Badge></div>
        <div className="flex flex-col py-1 md:py-4">
          <div className="mb-4 flex items-center gap-2"><Badge>{product.chocolateType} chocolate</Badge>{!product.inStock && <Badge className="bg-[#f3e5e2] text-berry">Out of stock</Badge>}</div>
          <h1 className="display-title text-[44px] leading-[0.94] md:text-[58px]">{product.flavour}<br />{product.chocolateType} chocolate</h1>
          <p className="mt-5 max-w-lg text-sm leading-6 text-[#766a60]">{product.description}</p>
          <p className="mt-7 text-[10px] font-semibold uppercase text-[#766a60]">Choose your box <span className="ml-1 font-normal normal-case">· Sample prices</span></p>
          <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="Pack size">
            {packSizes.map((size) => (
              <button
                key={size}
                aria-pressed={selectedPack === size}
                className={`focus-ring min-h-[72px] border px-2 py-3 text-left ${selectedPack === size ? 'border-ink bg-[#ebe5db]' : 'border-[#ddd6cc] bg-transparent'}`}
                onClick={() => setSelectedPack(size)}
                type="button"
              >
                <span className="block text-xs">{size} pieces</span>
                <span className="mt-1 block text-sm font-semibold">{formatCurrency(product.packPrices[size])}</span>
              </button>
            ))}
          </div>
          <Button className="mt-5 w-full" disabled={!product.inStock} onClick={() => addItem(product, selectedPack)}>
            <Plus size={16} /> {product.inStock ? 'Add to bag' : 'Out of stock'}
          </Button>
          <div className="mt-9 border-t border-[#ded7cd] pt-5">
            <p className="text-xs font-semibold">Ingredients</p>
            <p className="mt-2 text-xs leading-5 text-[#766a60]">{product.ingredients.join(', ')}</p>
            <p className="mt-4 text-xs font-semibold">Allergens</p>
            <p className="mt-2 text-xs leading-5 text-[#766a60]">Contains: {product.allergens.join(', ')}.</p>
            <p className="mt-4 text-[10px] text-[#8b7f74]">Sample product information; confirm before publishing.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
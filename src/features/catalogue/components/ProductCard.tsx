import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { packSizes } from '../../../config/packSizes';
import { formatCurrency } from '../../../lib/formatCurrency';
import type { Product } from '../../../types/product';
import Badge from '../../../components/ui/Badge';
import Card from '../../../components/ui/Card';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const smallestPack = packSizes[0];
  return (
    <Card className="group overflow-hidden border-0 bg-transparent">
      <Link aria-label={`View ${product.name}`} className="focus-ring block" to={`/products/${product.slug}`}>
        <div className="product-image relative aspect-[4/3] overflow-hidden">
          <img alt={product.imageAlt} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]" loading="lazy" src={product.imageUrl} />
          <Badge className="absolute left-3 top-3">Sample photo</Badge>
          {!product.inStock && <Badge className="absolute left-3 top-3">Out of stock</Badge>}
          <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink" aria-hidden="true"><ArrowUpRight size={17} strokeWidth={1.6} /></span>
        </div>
        <div className="px-1 pb-1 pt-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-[10px] font-semibold uppercase text-sage">{product.chocolateType} chocolate</p>
            <span className="text-[10px] text-[#81766b]">Sample price</span>
          </div>
          <h2 className="display-title text-[26px] leading-none">{product.flavour}</h2>
          <p className="mt-3 text-xs text-[#766a60]">From {formatCurrency(product.packPrices[smallestPack])} <span className="text-[#a1988f]">/ {smallestPack} pieces</span></p>
        </div>
      </Link>
    </Card>
  );
}
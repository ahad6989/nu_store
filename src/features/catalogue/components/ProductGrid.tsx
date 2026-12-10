import type { Product } from '../../../types/product';
import ProductCard from './ProductCard';

interface ProductGridProps {
  products: Product[];
}

export default function ProductGrid({ products }: ProductGridProps) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-8 md:gap-y-12">
      {products.map((product) => <ProductCard key={product.id} product={product} />)}
    </div>
  );
}
import { useState } from 'react';
import { catalogueFilters } from '../../../config/catalogue';
import Button from '../../../components/ui/Button';
import ProductGrid from '../components/ProductGrid';
import { useProducts } from '../hooks/useProducts';

export default function HomePage() {
  const { products, isLoading, error } = useProducts();
  const [activeFilter, setActiveFilter] = useState<(typeof catalogueFilters)[number]['value']>('all');
  const visibleProducts = activeFilter === 'all'
    ? products
    : products.filter((product) => product.chocolateType === activeFilter);

  return (
    <>
      <section className="page-shell grid items-end gap-6 pb-10 pt-12 md:grid-cols-[1fr_auto] md:pb-14 md:pt-20">
        <div className="max-w-[680px]">
          <p className="mb-4 text-[10px] font-semibold uppercase text-berry">Chocolate dates by nü</p>
          <h1 className="display-title max-w-[620px] text-[48px] leading-[0.92] md:text-[68px]">A little luxury,<br className="hidden sm:block" /> wrapped in chocolate.</h1>
        </div>
        <p className="max-w-[260px] pb-1 text-sm leading-6 text-[#766a60]">Soft dates, thoughtful fillings, and a delicate chocolate shell.</p>
      </section>

      <section className="page-shell pb-16" aria-labelledby="collection-heading">
        <div className="mb-6 flex flex-col gap-5 border-t border-[#ded7cd] pt-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase text-sage">The collection</p>
            <h2 id="collection-heading" className="display-title text-[34px] leading-none">Find your favourite</h2>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Filter by chocolate type">
            {catalogueFilters.map((filter) => (
              <Button
                key={filter.value}
                aria-pressed={activeFilter === filter.value}
                className={`min-h-10 shrink-0 rounded-full px-4 text-xs ${activeFilter === filter.value ? 'bg-ink text-paper' : 'border border-[#d6cec3] text-ink'}`}
                onClick={() => setActiveFilter(filter.value)}
                variant="quiet"
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </div>
        {isLoading ? <p className="py-12 text-sm text-[#766a60]">Loading the collection...</p> : error ? <p className="py-12 text-sm text-berry" role="alert">{error}</p> : visibleProducts.length ? <ProductGrid products={visibleProducts} /> : <p className="py-12 text-sm text-[#766a60]">The collection is being prepared.</p>}
      </section>
    </>
  );
}
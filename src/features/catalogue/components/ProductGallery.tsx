import { useState } from 'react';
import type { ProductImage } from '../../../types/product';

interface ProductGalleryProps {
  images: ProductImage[];
  fallbackUrl: string;
  fallbackAlt: string;
}

export default function ProductGallery({ images, fallbackUrl, fallbackAlt }: ProductGalleryProps) {
  const [selected, setSelected] = useState(0);
  const gallery = images.length > 0 ? images : [{ path: '', url: fallbackUrl, alt: fallbackAlt }];
  const currentImage = gallery[Math.min(selected, gallery.length - 1)];

  return (
    <div>
      <div className="product-image aspect-[4/4.2] overflow-hidden"><img alt={currentImage.alt} className="h-full w-full object-cover" src={currentImage.url} /></div>
      {gallery.length > 1 && <div aria-label="Product images" className="mt-3 flex gap-2 overflow-x-auto">{gallery.map((image, index) => <button aria-label={`View product image ${index + 1}`} aria-pressed={selected === index} className={`focus-ring h-16 w-16 shrink-0 overflow-hidden border ${selected === index ? 'border-ink' : 'border-transparent'}`} key={image.path} onClick={() => setSelected(index)} type="button"><img alt="" className="h-full w-full object-cover" src={image.url} /></button>)}</div>}
    </div>
  );
}
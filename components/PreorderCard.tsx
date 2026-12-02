'use client';

import { useLanguage } from '@/context/LanguageContext';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/lib/products';
import { priceLabel } from '@/lib/pricing';
import { pickLocalized } from '@/lib/localized';
import ProductCard from '@/components/ProductCard';

/** Pre-order card. Quick add is offered only for products with nothing to choose; products with options go to the detail page. */
export default function PreorderCard({
  product,
  useGridClass = false,
}: {
  product: Product;
  /** Apply the product's own grid placement classes (homepage mosaic). */
  useGridClass?: boolean;
}) {
  const { lang } = useLanguage();
  const { addPreorder } = useCart();

  return (
    <ProductCard
      href={`/products/${product.id}`}
      imageUrl={product.imageUrl}
      name={product.name}
      description={pickLocalized(product.descriptionEn, product.descriptionMs, lang)}
      price={priceLabel(product, lang)}
      badge="preorder"
      imageCount={product.imageUrls.length}
      className={useGridClass ? product.gridClass : ''}
      aspectClass={product.aspectClass}
    >
      {product.options.length === 0 ? (
        <button
          onClick={() => addPreorder(product)}
          className="bg-deep text-mist font-medium text-sm py-2 px-6 transition-colors hover:bg-dusk"
        >
          {lang === 'en' ? '+ Add to Cart' : '+ Tambah ke Troli'}
        </button>
      ) : null}
    </ProductCard>
  );
}

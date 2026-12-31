'use client';

import { useLanguage } from '@/context/LanguageContext';
import type { Product, ProductOption } from '@/lib/products';
import { formatMyr } from '@/lib/money';

/**
 * Radio-style picker for a product's options (sizes, materials, ...).
 * Render only when the product has options.
 */
export default function OptionSelector({
  product,
  selectedId,
  onSelect,
}: {
  product: Product;
  selectedId: string | null;
  onSelect: (option: ProductOption) => void;
}) {
  const { lang } = useLanguage();

  return (
    <div className="flex items-start gap-4">
      <span id="option-label" className="text-sm font-medium text-steel w-16 flex-none pt-2.5">
        {lang === 'en' ? 'Option' : 'Pilihan'}
      </span>
      <div role="radiogroup" aria-labelledby="option-label" className="flex min-w-0 flex-wrap gap-2">
        {product.options.map((option) => {
          const selected = option.id === selectedId;
          const override = option.priceMyr !== null && option.priceMyr !== product.priceMyr;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onSelect(option)}
              className={`min-h-[44px] min-w-[64px] break-words px-4 py-2.5 text-sm font-medium border transition-colors ${
                selected
                  ? 'bg-deep text-mist border-deep'
                  : 'bg-transparent text-midnight border-steel hover:border-silver'
              }`}
            >
              {option.label}
              {override ? (
                <span className="block text-[11px] font-normal opacity-80">{formatMyr(option.priceMyr as number)}</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

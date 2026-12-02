'use client';

import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import type { Product, ProductOption } from '@/lib/products';
import { buildPreorderLine, unitPriceFor } from '@/lib/cart-lines';
import { formatMyr } from '@/lib/money';
import { priceLabel } from '@/lib/pricing';
import { useWhatsAppCheckout } from '@/hooks/useWhatsAppCheckout';
import QuantityStepper from '@/components/QuantityStepper';
import OptionSelector from '@/components/OptionSelector';
import WarningIcon from '@/components/WarningIcon';
import WhatsAppIcon from '@/components/WhatsAppIcon';

/** Purchase controls for a pre-order product: price, optional option, quantity, cart and WhatsApp. */
export default function ProductPurchasePanel({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const [option, setOption] = useState<ProductOption | null>(null);
  const { addPreorder } = useCart();
  const { lang } = useLanguage();
  const { checkout } = useWhatsAppCheckout();

  const needsOption = product.options.length > 0;
  const canOrder = !needsOption || option !== null;
  const unitPrice = unitPriceFor(product, option);

  const handleAddToCart = () => {
    if (!canOrder) return;
    addPreorder(product, { option, quantity: qty });
  };

  const handleWhatsApp = () => {
    if (!canOrder) return;
    void checkout([buildPreorderLine(product, option, qty)]);
  };

  return (
    <div className="space-y-5">
      <div className="text-2xl font-serif text-midnight" data-testid="product-price">
        {option || !needsOption ? formatMyr(unitPrice) : priceLabel(product, lang)}
      </div>

      {needsOption ? <OptionSelector product={product} selectedId={option?.id ?? null} onSelect={setOption} /> : null}

      <QuantityStepper value={qty} onChange={setQty} />

      {needsOption && !option ? (
        <p role="status" className="flex items-center gap-2 text-sm font-semibold text-midnight">
          <WarningIcon className="h-4 w-4 flex-none" />
          {lang === 'en' ? 'Please choose an option.' : 'Sila pilih pilihan.'}
        </p>
      ) : null}

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={handleAddToCart}
          disabled={!canOrder}
          className="flex-1 bg-deep text-mist font-medium py-3.5 px-6 hover:bg-dusk transition-colors text-sm tracking-wide disabled:bg-steel disabled:cursor-not-allowed"
        >
          {lang === 'en' ? '+ Add to Cart' : '+ Tambah ke Troli'}
        </button>
        <button
          onClick={handleWhatsApp}
          disabled={!canOrder}
          className="flex-1 flex items-center justify-center gap-2 bg-deep text-mist font-medium py-3.5 px-6 hover:bg-dusk transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <WhatsAppIcon />
          {lang === 'en' ? 'Order via WhatsApp' : 'Pesan via WhatsApp'}
        </button>
      </div>
    </div>
  );
}

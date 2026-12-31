'use client';

import { useRef, useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import type { Product, ProductOption } from '@/lib/products';
import { buildPreorderLine, unitPriceFor } from '@/lib/cart-lines';
import { formatMyr } from '@/lib/money';
import { priceLabel } from '@/lib/pricing';
import { useWhatsAppCheckout } from '@/hooks/useWhatsAppCheckout';
import QuantityStepper from '@/components/QuantityStepper';
import OptionSelector from '@/components/OptionSelector';
import StickyBuyBar from '@/components/StickyBuyBar';
import WarningIcon from '@/components/WarningIcon';
import WhatsAppIcon from '@/components/WhatsAppIcon';

/** Purchase controls for a pre-order product: price, optional option, quantity, cart and WhatsApp. */
export default function ProductPurchasePanel({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const [option, setOption] = useState<ProductOption | null>(null);
  // True after the customer tried to buy without choosing an option.
  const [optionMissing, setOptionMissing] = useState(false);
  const optionsRef = useRef<HTMLDivElement>(null);
  const buyRef = useRef<HTMLButtonElement>(null);
  const { addPreorder } = useCart();
  const { lang } = useLanguage();
  const { checkout } = useWhatsAppCheckout();

  const needsOption = product.options.length > 0;
  const unitPrice = unitPriceFor(product, option);
  const price = option || !needsOption ? formatMyr(unitPrice) : priceLabel(product, lang);
  const addLabel = lang === 'en' ? '+ Add to Cart' : '+ Tambah ke Troli';

  /** Returns true when the order can go ahead; otherwise takes the customer to the options. */
  const ensureOption = () => {
    if (!needsOption || option) return true;
    setOptionMissing(true);
    optionsRef.current?.scrollIntoView?.({ block: 'center' });
    optionsRef.current?.querySelector<HTMLElement>('[role="radio"]')?.focus({ preventScroll: true });
    return false;
  };

  const handleSelect = (next: ProductOption) => {
    setOption(next);
    setOptionMissing(false);
  };

  const handleAddToCart = () => {
    if (!ensureOption()) return;
    addPreorder(product, { option, quantity: qty });
  };

  const handleWhatsApp = () => {
    if (!ensureOption()) return;
    void checkout([buildPreorderLine(product, option, qty)]);
  };

  return (
    <div className="space-y-5">
      <div className="text-2xl font-serif text-midnight" data-testid="product-price">
        {price}
      </div>

      {needsOption ? (
        <div
          ref={optionsRef}
          data-testid="option-area"
          data-missing={optionMissing}
          className={`space-y-3 ${optionMissing ? 'outline outline-2 outline-offset-8 outline-deep' : ''}`}
        >
          <OptionSelector product={product} selectedId={option?.id ?? null} onSelect={handleSelect} />
          {!option ? (
            <p
              role={optionMissing ? 'alert' : 'status'}
              className="flex items-center gap-2 text-sm font-semibold text-midnight"
            >
              <WarningIcon className="h-4 w-4 flex-none" />
              {lang === 'en' ? 'Please choose an option.' : 'Sila pilih pilihan.'}
            </p>
          ) : null}
        </div>
      ) : null}

      <QuantityStepper value={qty} onChange={setQty} />

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          ref={buyRef}
          type="button"
          onClick={handleAddToCart}
          className="min-h-[48px] flex-1 border border-deep bg-deep px-6 py-3 text-sm font-medium tracking-wide text-mist transition-colors hover:bg-dusk"
        >
          {addLabel}
        </button>
        <button
          type="button"
          onClick={handleWhatsApp}
          className="flex min-h-[48px] flex-1 items-center justify-center gap-2 border border-midnight bg-transparent px-6 py-3 text-sm font-medium text-midnight transition-colors hover:bg-deep hover:text-mist"
        >
          <WhatsAppIcon />
          {lang === 'en' ? 'Order via WhatsApp' : 'Pesan via WhatsApp'}
        </button>
      </div>

      <StickyBuyBar watch={buyRef} price={price} label={addLabel} onClick={handleAddToCart} />
    </div>
  );
}

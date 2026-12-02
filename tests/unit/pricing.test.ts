import { describe, it, expect } from 'vitest';
import { priceLabel } from '@/lib/pricing';
import { OPTION_LARGE, OPTION_SMALL, product, sizedProduct } from './fixtures';

describe('priceLabel', () => {
  it('shows the plain price for a product with no options', () => {
    expect(priceLabel(product, 'en')).toBe('RM 480');
  });

  it('shows the plain price when every option costs the same', () => {
    expect(priceLabel({ ...sizedProduct, options: [OPTION_SMALL, { ...OPTION_SMALL, id: 'm', label: 'Medium' }] }, 'en')).toBe(
      'RM 620'
    );
  });

  it('shows "From" the lowest price when options differ', () => {
    expect(priceLabel(sizedProduct, 'en')).toBe('From RM 620');
    expect(priceLabel(sizedProduct, 'ms')).toBe('Dari RM 620');
  });

  it('uses the lowest option price when it is below the base price', () => {
    const cheaper = { ...sizedProduct, options: [{ ...OPTION_SMALL, priceMyr: 500 }, OPTION_LARGE] };
    expect(priceLabel(cheaper, 'en')).toBe('From RM 500');
  });
});

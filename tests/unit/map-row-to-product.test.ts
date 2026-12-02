import { describe, it, expect } from 'vitest';
import { mapRowToProduct, type ProductRowWithOptions } from '@/lib/products';
import type { ProductOptionRow } from '@/lib/supabase/database.types';

const A = 'https://res.cloudinary.com/demo/image/upload/a.jpg';
const B = 'https://res.cloudinary.com/demo/image/upload/b.jpg';
const C = 'https://example.com/c.png';

function makeRow(overrides: Partial<ProductRowWithOptions> = {}): ProductRowWithOptions {
  return {
    id: 'songket-clutch',
    name: 'Songket Clutch',
    description_en: 'English description',
    description_ms: 'Penerangan Bahasa Melayu',
    price: 'RM 480',
    price_myr: 480,
    bg: '#8B3A3A',
    grid_class: 'col-span-1 lg:col-span-2',
    aspect_class: 'aspect-[4/5]',
    image_url: A,
    image_urls: [A],
    is_published: true,
    details: null,
    cloudinary_public_id: null,
    cloudinary_public_ids: [],
    sort_order: 3,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-02T00:00:00Z',
    product_options: [],
    ...overrides,
  };
}

function makeOption(overrides: Partial<ProductOptionRow> = {}): ProductOptionRow {
  return {
    id: '00000000-0000-4000-8000-000000000001',
    product_id: 'songket-clutch',
    label: 'Small',
    sort_order: 0,
    price_override_myr: null,
    is_active: true,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

describe('mapRowToProduct', () => {
  it('maps snake_case fields to camelCase and derives the display price', () => {
    expect(mapRowToProduct(makeRow())).toEqual({
      id: 'songket-clutch',
      name: 'Songket Clutch',
      descriptionEn: 'English description',
      descriptionMs: 'Penerangan Bahasa Melayu',
      price: 'RM 480',
      priceMyr: 480,
      bg: '#8B3A3A',
      gridClass: 'col-span-1 lg:col-span-2',
      aspectClass: 'aspect-[4/5]',
      imageUrls: [A],
      imageUrl: A,
      details: null,
      options: [],
    });
  });

  it('maps a missing description to an empty string', () => {
    const onlyMs = mapRowToProduct(makeRow({ description_en: null }));
    expect(onlyMs.descriptionEn).toBe('');
    expect(onlyMs.descriptionMs).toBe('Penerangan Bahasa Melayu');
    const onlyEn = mapRowToProduct(makeRow({ description_ms: null }));
    expect(onlyEn.descriptionEn).toBe('English description');
    expect(onlyEn.descriptionMs).toBe('');
  });

  it('derives the display price from price_myr, ignoring the legacy price text', () => {
    expect(mapRowToProduct(makeRow({ price: 'stale', price_myr: 350 })).price).toBe('RM 350');
    expect(mapRowToProduct(makeRow({ price: null, price_myr: 350 })).price).toBe('RM 350');
    expect(mapRowToProduct(makeRow({ price_myr: 480.5 })).price).toBe('RM 480.50');
  });

  it('accepts price_myr delivered as a numeric string', () => {
    const result = mapRowToProduct(makeRow({ price_myr: '220.00' as unknown as number }));
    expect(result.priceMyr).toBe(220);
    expect(result.price).toBe('RM 220');
  });

  describe('images', () => {
    it('keeps every photo in order, with the first as the cover', () => {
      const result = mapRowToProduct(makeRow({ image_urls: [B, A, C], image_url: B }));
      expect(result.imageUrls).toEqual([B, A, C]);
      expect(result.imageUrl).toBe(B);
    });

    it('passes URLs through exactly, including query strings', () => {
      const url = 'https://res.cloudinary.com/demo/a.jpg?x=1&y=2#z';
      const result = mapRowToProduct(makeRow({ image_urls: [url, B] }));
      expect(result.imageUrls[0]).toBe(url);
      expect(result.imageUrl).toBe(url);
    });

    it('ignores blank entries without reordering the rest', () => {
      const result = mapRowToProduct(makeRow({ image_urls: ['', B, '   ', C] }));
      expect(result.imageUrls).toEqual([B, C]);
      expect(result.imageUrl).toBe(B);
    });

    it('falls back to the legacy image_url when image_urls is empty or missing', () => {
      expect(mapRowToProduct(makeRow({ image_urls: [], image_url: B })).imageUrls).toEqual([B]);
      const old = makeRow({ image_url: C });
      delete (old as Partial<ProductRowWithOptions>).image_urls;
      const result = mapRowToProduct(old);
      expect(result.imageUrls).toEqual([C]);
      expect(result.imageUrl).toBe(C);
    });

    it('has no cover when the row has no image at all', () => {
      const result = mapRowToProduct(makeRow({ image_urls: [], image_url: '' }));
      expect(result.imageUrls).toEqual([]);
      expect(result.imageUrl).toBe('');
    });

    it('does not expose the uploaded-asset ids', () => {
      const result = mapRowToProduct(makeRow({ cloudinary_public_ids: ['fat-rahz/production/x'] }));
      expect(result).not.toHaveProperty('cloudinaryPublicIds');
      expect(result).not.toHaveProperty('cloudinary_public_ids');
    });
  });

  describe('options', () => {
    it('returns no options for a product with nothing to choose', () => {
      expect(mapRowToProduct(makeRow({ product_options: null })).options).toEqual([]);
      expect(mapRowToProduct(makeRow({ product_options: undefined })).options).toEqual([]);
    });

    it('maps, sorts by sort_order then label, and keeps null overrides', () => {
      const options = [
        makeOption({ id: 'c', label: 'Large', sort_order: 2, price_override_myr: 680 }),
        makeOption({ id: 'b', label: 'Medium', sort_order: 1 }),
        makeOption({ id: 'a2', label: 'Beta', sort_order: 0 }),
        makeOption({ id: 'a1', label: 'Alpha', sort_order: 0 }),
      ];
      const result = mapRowToProduct(makeRow({ product_options: options })).options;
      expect(result.map((s) => s.label)).toEqual(['Alpha', 'Beta', 'Medium', 'Large']);
      expect(result.find((s) => s.label === 'Large')?.priceMyr).toBe(680);
      expect(result.find((s) => s.label === 'Medium')?.priceMyr).toBeNull();
    });

    it('drops inactive options', () => {
      const options = [makeOption({ label: 'Hidden', is_active: false }), makeOption({ id: 'x', label: 'Shown' })];
      expect(mapRowToProduct(makeRow({ product_options: options })).options.map((s) => s.label)).toEqual(['Shown']);
    });
  });

  describe('details', () => {
    it('keeps non-empty string values only', () => {
      const details = { Material: 'Batik', Empty: '  ', Count: 3 as unknown as string };
      expect(mapRowToProduct(makeRow({ details })).details).toEqual({ Material: 'Batik' });
    });

    it.each([[null], [[]], ['text'], [42], [{}]])('returns null for %j', (details) => {
      expect(mapRowToProduct(makeRow({ details: details as never })).details).toBeNull();
    });
  });

  it('does not mutate the input row and returns a new object each call', () => {
    const row = makeRow({ image_urls: [A, B], product_options: [makeOption()] });
    const snapshot = structuredClone(row);
    Object.freeze(row);
    expect(() => mapRowToProduct(row)).not.toThrow();
    expect(row).toEqual(snapshot);
    expect(mapRowToProduct(row)).not.toBe(mapRowToProduct(row));
  });
});

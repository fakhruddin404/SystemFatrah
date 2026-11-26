import { describe, it, expect } from 'vitest';
import { mapRowToReadyStockItem, normalizeReadyStockCode } from '@/lib/ready-stock';
import type { ReadyStockRow } from '@/lib/supabase/database.types';

function makeRow(overrides: Partial<ReadyStockRow> = {}): ReadyStockRow {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    code: 'RS-0042',
    name: 'Pesisir Sling',
    description_en: 'English',
    description_ms: 'Melayu',
    price_myr: 180,
    size_label: 'Medium',
    image_url: 'https://res.cloudinary.com/demo/image/upload/a.jpg',
    image_urls: [
      'https://res.cloudinary.com/demo/image/upload/a.jpg',
      'https://res.cloudinary.com/demo/image/upload/b.jpg',
    ],
    cloudinary_public_id: null,
    cloudinary_public_ids: ['fat-rahz/production/a'],
    status: 'available',
    sold_at: null,
    sort_order: 0,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

describe('mapRowToReadyStockItem', () => {
  it('maps the public fields and derives the display price', () => {
    expect(mapRowToReadyStockItem(makeRow())).toEqual({
      id: '11111111-1111-4111-8111-111111111111',
      code: 'RS-0042',
      name: 'Pesisir Sling',
      descriptionEn: 'English',
      descriptionMs: 'Melayu',
      price: 'RM 180',
      priceMyr: 180,
      sizeLabel: 'Medium',
      imageUrls: [
        'https://res.cloudinary.com/demo/image/upload/a.jpg',
        'https://res.cloudinary.com/demo/image/upload/b.jpg',
      ],
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/a.jpg',
    });
  });

  it('treats a blank or missing size as one size', () => {
    expect(mapRowToReadyStockItem(makeRow({ size_label: null })).sizeLabel).toBeNull();
    expect(mapRowToReadyStockItem(makeRow({ size_label: '   ' })).sizeLabel).toBeNull();
    expect(mapRowToReadyStockItem(makeRow({ size_label: ' Large ' })).sizeLabel).toBe('Large');
  });

  it('does not leak admin-only columns to the public shape', () => {
    const item = mapRowToReadyStockItem(makeRow());
    expect(item).not.toHaveProperty('cloudinary_public_id');
    expect(item).not.toHaveProperty('cloudinaryPublicId');
    expect(item).not.toHaveProperty('cloudinaryPublicIds');
    expect(item).not.toHaveProperty('cloudinary_public_ids');
    expect(item).not.toHaveProperty('status');
    expect(item).not.toHaveProperty('soldAt');
  });

  it('keeps photos in order with the first as the cover', () => {
    const item = mapRowToReadyStockItem(makeRow({ image_urls: ['https://x/2.jpg', 'https://x/1.jpg', 'https://x/3.jpg'] }));
    expect(item.imageUrls).toEqual(['https://x/2.jpg', 'https://x/1.jpg', 'https://x/3.jpg']);
    expect(item.imageUrl).toBe('https://x/2.jpg');
  });

  it('falls back to the legacy image_url when image_urls is empty', () => {
    const item = mapRowToReadyStockItem(makeRow({ image_urls: [], image_url: 'https://x/legacy.jpg' }));
    expect(item.imageUrls).toEqual(['https://x/legacy.jpg']);
    expect(item.imageUrl).toBe('https://x/legacy.jpg');
  });

  it('accepts price_myr delivered as a numeric string', () => {
    expect(mapRowToReadyStockItem(makeRow({ price_myr: '90.50' as unknown as number })).price).toBe('RM 90.50');
  });
});

describe('normalizeReadyStockCode', () => {
  it('uppercases, trims and decodes URL segments', () => {
    expect(normalizeReadyStockCode('rs-0042')).toBe('RS-0042');
    expect(normalizeReadyStockCode('%20rs-0042%20')).toBe('RS-0042');
  });
});

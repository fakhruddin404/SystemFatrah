// @vitest-environment node
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import {
  SeedValidationError,
  seedProducts,
  seedReadyStock,
  seedOptions,
  toInsertRows,
  validateRows,
  parseCsv,
} from '../../scripts/seed-products';

const read = (name: string) =>
  readFileSync(path.join(__dirname, '..', '..', 'scripts', 'seed-data', name), 'utf8');

describe('product rows', () => {
  it('writes the numeric price and never the legacy price text', async () => {
    const upsert = vi.fn(async (rows: unknown[]) => rows.length);
    await seedProducts(read('products.csv'), upsert);
    const rows = upsert.mock.calls[0][0] as Record<string, unknown>[];
    expect(rows.map((r) => r.price_myr)).toEqual([480, 350, 220, 620, 150]);
    for (const row of rows) expect(row).not.toHaveProperty('price');
  });

  it('keeps fractional prices exact', () => {
    const validation = validateRows(parseCsv(read('products.csv')));
    if (!validation.ok) throw new Error('fixture invalid');
    const rows = toInsertRows([{ ...validation.rows[0], price: 'RM 480.50' }]);
    expect(rows[0].price_myr).toBe(480.5);
  });
});

describe('seedOptions', () => {
  it('maps the bundled CSV, with empty overrides as null', async () => {
    const upsert = vi.fn(async (rows: unknown[]) => rows.length);
    const count = await seedOptions(read('product-options.csv'), upsert);
    expect(count).toBe(7);
    const rows = upsert.mock.calls[0][0] as Record<string, unknown>[];
    expect(rows[0]).toEqual({ product_id: 'p1', label: 'Medium', sort_order: 0, price_override_myr: null });
    expect(rows[4]).toEqual({ product_id: 'p4', label: 'Large', sort_order: 2, price_override_myr: 680 });
    // Options are not only sizes: p3 varies by material.
    expect(rows[5]).toEqual({ product_id: 'p3', label: 'Kain Batik', sort_order: 0, price_override_myr: null });
    expect(rows[6]).toEqual({ product_id: 'p3', label: 'Kain Pelikat', sort_order: 1, price_override_myr: 260 });
  });

  it('aborts before writing when a row is invalid', async () => {
    const upsert = vi.fn(async (rows: unknown[]) => rows.length);
    const bad = 'productId,label,sortOrder,priceOverrideMyr\np1,,0,\n';
    const err = await seedOptions(bad, upsert).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(SeedValidationError);
    expect((err as SeedValidationError).issue.field).toBe('label');
    expect(upsert).not.toHaveBeenCalled();
  });

  it('rejects a malformed price override', async () => {
    const upsert = vi.fn(async (rows: unknown[]) => rows.length);
    const bad = 'productId,label,sortOrder,priceOverrideMyr\np1,Large,1,abc\n';
    await expect(seedOptions(bad, upsert)).rejects.toBeInstanceOf(SeedValidationError);
    expect(upsert).not.toHaveBeenCalled();
  });
});

describe('seedReadyStock', () => {
  it('maps the bundled sample bags, with empty size as null', async () => {
    const upsert = vi.fn(async (rows: unknown[]) => rows.length);
    const count = await seedReadyStock(read('ready-stock.csv'), upsert);
    expect(count).toBe(3);
    const rows = upsert.mock.calls[0][0] as Record<string, unknown>[];
    expect(rows.map((r) => r.code)).toEqual(['RS-SAMPLE-1', 'RS-SAMPLE-2', 'RS-SAMPLE-3']);
    expect(rows[0]).toMatchObject({ price_myr: 180, size_label: 'Medium' });
    expect(rows[1]).toMatchObject({ price_myr: 120, size_label: null });
    // Pipe-separated links become an ordered list; the first is the cover.
    expect((rows[0].image_urls as string[]).length).toBe(3);
    expect((rows[1].image_urls as string[]).length).toBe(2);
    expect((rows[2].image_urls as string[]).length).toBe(1);
    expect(rows[0].image_urls as string[]).toEqual(expect.arrayContaining([expect.stringMatching(/^https:\/\//)]));
    for (const row of rows) expect(row).not.toHaveProperty('image_url');
  });

  it('uses sample codes that can never collide with generated RS-#### codes', () => {
    for (const code of ['RS-SAMPLE-1', 'RS-SAMPLE-2', 'RS-SAMPLE-3']) {
      expect(code).not.toMatch(/^RS-\d{4,}$/);
    }
  });

  it.each([
    ['a non-https link', 'http://x.com/a.jpg'],
    ['one bad link among good ones', 'https://x.com/a.jpg|http://x.com/b.jpg'],
    ['an empty list', ' '],
    ['more than ten links', Array.from({ length: 11 }, (_, i) => `https://x.com/${i}.jpg`).join('|')],
  ])('rejects %s before writing', async (_label, imageUrls) => {
    const upsert = vi.fn(async (rows: unknown[]) => rows.length);
    const bad = `code,name,descriptionEn,descriptionMs,priceMyr,sizeLabel,imageUrls\nRS-X,Bag,,,100,,${imageUrls}\n`;
    const err = await seedReadyStock(bad, upsert).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(SeedValidationError);
    expect((err as SeedValidationError).issue.field).toMatch(/^imageUrls/);
    expect(upsert).not.toHaveBeenCalled();
  });

  it('accepts up to ten links and trims spaces around the separators', async () => {
    const upsert = vi.fn(async (rows: unknown[]) => rows.length);
    const links = Array.from({ length: 10 }, (_, i) => `https://x.com/${i}.jpg`).join(' | ');
    const ok = `code,name,descriptionEn,descriptionMs,priceMyr,sizeLabel,imageUrls\nRS-X,Bag,,,100,,${links}\n`;
    await expect(seedReadyStock(ok, upsert)).resolves.toBe(1);
    const rows = upsert.mock.calls[0][0] as { image_urls: string[] }[];
    expect(rows[0].image_urls).toHaveLength(10);
    expect(rows[0].image_urls[0]).toBe('https://x.com/0.jpg');
  });
});

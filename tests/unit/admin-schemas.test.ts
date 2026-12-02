import { describe, it, expect } from 'vitest';
import {
  ProductInput,
  ReadyStockInput,
  detailsToText,
  formDataToObject,
  parseDetailsText,
  parseInput,
} from '@/lib/admin/schemas';

const IMG = 'https://res.cloudinary.com/demo/image/upload/v1/a.jpg';
const IMG2 = 'https://res.cloudinary.com/demo/image/upload/v1/fat-rahz/production/b.jpg';
const photos = (...urls: string[]) => JSON.stringify(urls);

const validBag = {
  name: ' Pesisir Sling ',
  priceMyr: '180',
  imageUrls: photos(IMG),
};

describe('ReadyStockInput', () => {
  it('accepts a minimal bag and applies defaults', () => {
    const result = parseInput(ReadyStockInput, validBag);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data).toEqual({
      name: 'Pesisir Sling',
      descriptionEn: null,
      descriptionMs: null,
      priceMyr: 180,
      sizeLabel: null,
      imageUrls: [IMG],
      cloudinaryPublicIds: [],
      status: 'available',
    });
  });

  it('keeps optional fields when present', () => {
    const result = parseInput(ReadyStockInput, {
      ...validBag,
      descriptionEn: ' Nice ',
      sizeLabel: ' Medium ',
      priceMyr: '180.50',
      status: 'sold',
    });
    expect(result.ok && result.data).toMatchObject({
      descriptionEn: 'Nice',
      sizeLabel: 'Medium',
      priceMyr: 180.5,
      status: 'sold',
    });
  });

  it('accepts any https image host (pasted links)', () => {
    expect(parseInput(ReadyStockInput, { ...validBag, imageUrls: photos('https://example.com/pic.jpg') }).ok).toBe(true);
  });

  it.each([
    ['name', { name: '   ' }],
    ['name', { name: 'x'.repeat(121) }],
    ['priceMyr', { priceMyr: '' }],
    ['priceMyr', { priceMyr: '-5' }],
    ['priceMyr', { priceMyr: '12.345' }],
    ['priceMyr', { priceMyr: 'abc' }],
    ['priceMyr', { priceMyr: '1e3' }],
    ['imageUrls', { imageUrls: '' }],
    ['imageUrls', { imageUrls: '[]' }],
    ['imageUrls', { imageUrls: '{not json' }],
    ['imageUrls', { imageUrls: photos('http://example.com/a.jpg') }],
    ['imageUrls', { imageUrls: photos('javascript:alert(1)') }],
    ['imageUrls', { imageUrls: photos('not a url') }],
    ['imageUrls', { imageUrls: photos(IMG, IMG) }],
    ['imageUrls', { imageUrls: photos(...Array.from({ length: 11 }, (_, i) => `https://example.com/${i}.jpg`)) }],
    ['status', { status: 'reserved' }],
    ['sizeLabel', { sizeLabel: 'x'.repeat(41) }],
  ])('rejects invalid %s', (field, override) => {
    const result = parseInput(ReadyStockInput, { ...validBag, ...override });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.fieldErrors)).toContain(field);
  });

  describe('several photos', () => {
    it('keeps the order, so the first photo is the cover', () => {
      const result = parseInput(ReadyStockInput, { ...validBag, imageUrls: photos(IMG2, IMG, 'https://example.com/c.jpg') });
      expect(result.ok && result.data.imageUrls).toEqual([IMG2, IMG, 'https://example.com/c.jpg']);
    });

    it('accepts exactly ten photos', () => {
      const ten = Array.from({ length: 10 }, (_, i) => `https://example.com/${i}.jpg`);
      expect(parseInput(ReadyStockInput, { ...validBag, imageUrls: photos(...ten) }).ok).toBe(true);
    });

    it('reports a clear message when there are no photos', () => {
      const result = parseInput(ReadyStockInput, { ...validBag, imageUrls: '[]' });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.fieldErrors.imageUrls).toBe('Add at least one photo');
    });

    it('reports a clear message for too many photos', () => {
      const eleven = Array.from({ length: 11 }, (_, i) => `https://example.com/${i}.jpg`);
      const result = parseInput(ReadyStockInput, { ...validBag, imageUrls: photos(...eleven) });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.fieldErrors.imageUrls).toMatch(/10 photos or fewer/);
    });

    it('trims whitespace around each link', () => {
      const result = parseInput(ReadyStockInput, { ...validBag, imageUrls: JSON.stringify([`  ${IMG}  `]) });
      expect(result.ok && result.data.imageUrls).toEqual([IMG]);
    });

    it('rejects non-string entries', () => {
      expect(parseInput(ReadyStockInput, { ...validBag, imageUrls: JSON.stringify([IMG, 42, null]) }).ok).toBe(false);
      expect(parseInput(ReadyStockInput, { ...validBag, imageUrls: JSON.stringify({ url: IMG }) }).ok).toBe(false);
    });
  });

  describe('uploaded photos', () => {
    it('accepts ids that match a Cloudinary link in the list', () => {
      const result = parseInput(ReadyStockInput, {
        ...validBag,
        imageUrls: photos(IMG, IMG2),
        cloudinaryPublicIds: JSON.stringify(['fat-rahz/production/b']),
      });
      expect(result.ok && result.data.cloudinaryPublicIds).toEqual(['fat-rahz/production/b']);
    });

    it('rejects an uploaded id that matches no photo in the list', () => {
      const result = parseInput(ReadyStockInput, {
        ...validBag,
        imageUrls: photos(IMG),
        cloudinaryPublicIds: JSON.stringify(['fat-rahz/production/not-there']),
      });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.fieldErrors.imageUrls).toMatch(/Cloudinary/);
    });

    it('rejects an uploaded id whose photo is not a Cloudinary link', () => {
      const result = parseInput(ReadyStockInput, {
        ...validBag,
        imageUrls: photos('https://example.com/fat-rahz/production/b.jpg'),
        cloudinaryPublicIds: JSON.stringify(['fat-rahz/production/b']),
      });
      expect(result.ok).toBe(false);
    });

    it('treats pasted links as having no uploaded ids by default', () => {
      const result = parseInput(ReadyStockInput, { ...validBag, imageUrls: photos(IMG, 'https://example.com/b.jpg') });
      expect(result.ok && result.data.cloudinaryPublicIds).toEqual([]);
    });

    it('rejects malformed or oversized id lists', () => {
      expect(parseInput(ReadyStockInput, { ...validBag, cloudinaryPublicIds: '{nope' }).ok).toBe(false);
      expect(parseInput(ReadyStockInput, { ...validBag, cloudinaryPublicIds: JSON.stringify(['']) }).ok).toBe(false);
    });
  });
});
describe('ProductInput', () => {
  const validProduct = {
    id: 'senja-tote',
    name: 'Senja Tote',
    descriptionEn: 'English',
    descriptionMs: 'Melayu',
    priceMyr: '480',
    imageUrls: photos(IMG),
  };

  it('accepts a minimal product and applies defaults', () => {
    const result = parseInput(ProductInput, validProduct);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data).toMatchObject({
      id: 'senja-tote',
      priceMyr: 480,
      bg: '#8B3A3A',
      gridClass: 'col-span-1 lg:col-span-2',
      aspectClass: 'aspect-[4/5]',
      sortOrder: 0,
      isPublished: false,
      details: null,
      options: [],
      imageUrls: [IMG],
      cloudinaryPublicIds: [],
    });
  });

  it('maps the published checkbox', () => {
    const on = parseInput(ProductInput, { ...validProduct, isPublished: 'on' });
    expect(on.ok && on.data.isPublished).toBe(true);
  });

  it.each([['p1'], ['senja-tote'], ['a1-b2-c3']])('accepts id %s', (id) => {
    expect(parseInput(ProductInput, { ...validProduct, id }).ok).toBe(true);
  });

  it.each([[''], ['Senja Tote'], ['UPPER'], ['-lead'], ['trail-'], ['dou--ble'], ['under_score'], ['a/b']])(
    'rejects id %j',
    (id) => {
      const result = parseInput(ProductInput, { ...validProduct, id });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.fieldErrors.id).toBeDefined();
    }
  );

  describe('descriptions', () => {
    it('accepts a description in only one language and stores the other as null', () => {
      const onlyMs = parseInput(ProductInput, { ...validProduct, descriptionEn: '' });
      expect(onlyMs.ok && onlyMs.data).toMatchObject({ descriptionEn: null, descriptionMs: 'Melayu' });

      const onlyEn = parseInput(ProductInput, { ...validProduct, descriptionMs: '   ' });
      expect(onlyEn.ok && onlyEn.data).toMatchObject({ descriptionEn: 'English', descriptionMs: null });
    });

    it('treats a missing field like a blank one', () => {
      const { descriptionEn: _en, ...rest } = validProduct;
      const result = parseInput(ProductInput, rest);
      expect(result.ok && result.data).toMatchObject({ descriptionEn: null, descriptionMs: 'Melayu' });
    });

    it('requires at least one description and reports it on the Bahasa Melayu field', () => {
      for (const blank of [{ descriptionEn: '', descriptionMs: '' }, { descriptionEn: ' ', descriptionMs: '\n' }]) {
        const result = parseInput(ProductInput, { ...validProduct, ...blank });
        expect(result.ok).toBe(false);
        if (!result.ok) expect(result.fieldErrors.descriptionMs).toBe('Add a description in at least one language');
      }
    });

    it('still limits each description to 500 characters', () => {
      const result = parseInput(ProductInput, { ...validProduct, descriptionEn: 'x'.repeat(501) });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.fieldErrors.descriptionEn).toMatch(/500/);
    });
  });

  it('rejects layout values outside the allowed options', () => {
    expect(parseInput(ProductInput, { ...validProduct, gridClass: 'hidden' }).ok).toBe(false);
    expect(parseInput(ProductInput, { ...validProduct, aspectClass: 'aspect-[9/1]' }).ok).toBe(false);
  });

  it('rejects an invalid accent colour and sort order', () => {
    expect(parseInput(ProductInput, { ...validProduct, bg: 'red' }).ok).toBe(false);
    expect(parseInput(ProductInput, { ...validProduct, sortOrder: '-1' }).ok).toBe(false);
    expect(parseInput(ProductInput, { ...validProduct, sortOrder: '2' }).ok).toBe(true);
  });

  describe('options', () => {
    const options = (value: unknown) => ({ ...validProduct, options: JSON.stringify(value) });

    it('parses options with and without a price override', () => {
      const result = parseInput(
        ProductInput,
        options([
          { label: 'Small', priceOverrideMyr: null, sortOrder: 0 },
          { id: '00000000-0000-4000-8000-000000000001', label: 'Large', priceOverrideMyr: 680, sortOrder: 1 },
        ])
      );
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data.options).toHaveLength(2);
        expect(result.data.options[1].priceOverrideMyr).toBe(680);
      }
    });

    it('treats a missing or empty value as no options', () => {
      expect(parseInput(ProductInput, { ...validProduct, options: '' }).ok).toBe(true);
      expect(parseInput(ProductInput, validProduct).ok).toBe(true);
    });

    it('accepts material tags as well as sizes', () => {
      const result = parseInput(
        ProductInput,
        options([
          { label: 'Kain Batik', priceOverrideMyr: null, sortOrder: 0 },
          { label: 'Kain Pelikat', priceOverrideMyr: 520, sortOrder: 1 },
        ])
      );
      expect(result.ok && result.data.options.map((o) => o.label)).toEqual(['Kain Batik', 'Kain Pelikat']);
    });

    it('reports blank labels and more than 20 options in terms of options', () => {
      const blank = parseInput(ProductInput, options([{ label: ' ', priceOverrideMyr: null, sortOrder: 0 }]));
      expect(!blank.ok && blank.fieldErrors.options).toBe('Option label is required');

      const many = Array.from({ length: 21 }, (_, i) => ({ label: `O${i}`, priceOverrideMyr: null, sortOrder: i }));
      const tooMany = parseInput(ProductInput, options(many));
      expect(!tooMany.ok && tooMany.fieldErrors.options).toBe('Use 20 options or fewer');
    });

    it('rejects malformed JSON', () => {
      const result = parseInput(ProductInput, { ...validProduct, options: '{nope' });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.fieldErrors.options).toMatch(/invalid/i);
    });

    it('rejects blank labels, negative prices and duplicate labels', () => {
      expect(parseInput(ProductInput, options([{ label: ' ', priceOverrideMyr: null, sortOrder: 0 }])).ok).toBe(false);
      expect(parseInput(ProductInput, options([{ label: 'S', priceOverrideMyr: -1, sortOrder: 0 }])).ok).toBe(false);
      const dup = parseInput(
        ProductInput,
        options([
          { label: 'Small', priceOverrideMyr: null, sortOrder: 0 },
          { label: 'small', priceOverrideMyr: null, sortOrder: 1 },
        ])
      );
      expect(dup.ok).toBe(false);
      if (!dup.ok) expect(dup.fieldErrors.options).toMatch(/different/);
    });
  });
});

describe('details helpers', () => {
  it('parses "Label: value" lines and ignores the rest', () => {
    expect(parseDetailsText('Material: Terengganu batik\nno colon here\n: missing label\nLining:  Cotton ')).toEqual({
      Material: 'Terengganu batik',
      Lining: 'Cotton',
    });
  });

  it('keeps colons inside values', () => {
    expect(parseDetailsText('Size: 30 x 20 cm (w:h)')).toEqual({ Size: '30 x 20 cm (w:h)' });
  });

  it('returns null when nothing usable is entered', () => {
    expect(parseDetailsText('')).toBeNull();
    expect(parseDetailsText('just words')).toBeNull();
  });

  it('round-trips through detailsToText', () => {
    const details = { Material: 'Batik', Lining: 'Cotton' };
    expect(parseDetailsText(detailsToText(details))).toEqual(details);
    expect(detailsToText(null)).toBe('');
  });
});

describe('form helpers', () => {
  it('drops file entries when converting FormData', () => {
    const fd = new FormData();
    fd.append('name', 'x');
    fd.append('file', new Blob(['a']), 'a.txt');
    expect(formDataToObject(fd)).toEqual({ name: 'x' });
  });

  it('reports the first message and the first issue per field', () => {
    const result = parseInput(ReadyStockInput, { name: '', priceMyr: '' });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeTruthy();
      expect(Object.keys(result.fieldErrors).sort()).toEqual(['imageUrls', 'name', 'priceMyr']);
    }
  });
});

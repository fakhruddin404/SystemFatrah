import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  addLinks,
  addUploaded,
  makeCover,
  moveEarlier,
  moveImage,
  moveLater,
  pairImages,
  removeImage,
  removedPublicIds,
  serializeImages,
  splitLinks,
  type GalleryImage,
} from '@/lib/admin/gallery';

const img = (n: number | string, publicId: string | null = null): GalleryImage => ({
  url: `https://example.com/${n}.jpg`,
  publicId,
});
const urls = (list: GalleryImage[]) => list.map((i) => i.url.replace('https://example.com/', '').replace('.jpg', ''));

describe('reordering', () => {
  const list = [img('a'), img('b'), img('c'), img('d')];

  it('moves a photo earlier and later', () => {
    expect(urls(moveEarlier(list, 2))).toEqual(['a', 'c', 'b', 'd']);
    expect(urls(moveLater(list, 1))).toEqual(['a', 'c', 'b', 'd']);
  });

  it('cannot move the first earlier or the last later', () => {
    expect(urls(moveEarlier(list, 0))).toEqual(['a', 'b', 'c', 'd']);
    expect(urls(moveLater(list, 3))).toEqual(['a', 'b', 'c', 'd']);
  });

  it('makes any photo the cover and keeps the rest in order', () => {
    expect(urls(makeCover(list, 3))).toEqual(['d', 'a', 'b', 'c']);
    expect(urls(makeCover(list, 0))).toEqual(['a', 'b', 'c', 'd']);
  });

  it('ignores out-of-range indexes', () => {
    expect(urls(moveImage(list, -1, 2))).toEqual(['a', 'b', 'c', 'd']);
    expect(urls(moveImage(list, 1, 9))).toEqual(['a', 'b', 'c', 'd']);
    expect(urls(makeCover(list, 7))).toEqual(['a', 'b', 'c', 'd']);
  });

  it('never mutates its input', () => {
    const snapshot = structuredClone(list);
    Object.freeze(list);
    moveEarlier(list, 2);
    makeCover(list, 3);
    removeImage(list, 1);
    expect(list).toEqual(snapshot);
  });

  it('always keeps the same set of photos (property)', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 10 }), fc.integer({ min: -2, max: 12 }), fc.integer({ min: -2, max: 12 }), (n, from, to) => {
        const input = Array.from({ length: n }, (_, i) => img(i));
        const out = moveImage(input, from, to);
        expect(out).toHaveLength(n);
        expect([...urls(out)].sort()).toEqual([...urls(input)].sort());
      })
    );
  });

  it('removes a photo, and removing the cover promotes the next one', () => {
    expect(urls(removeImage(list, 1))).toEqual(['a', 'c', 'd']);
    expect(urls(removeImage(list, 0))).toEqual(['b', 'c', 'd']);
    expect(urls(removeImage(list, 9))).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('splitLinks', () => {
  it('splits on any whitespace and keeps commas inside URLs', () => {
    expect(splitLinks('https://a/x.jpg\nhttps://b/w_400,h_300/y.jpg   https://c/z.jpg\r\n')).toEqual([
      'https://a/x.jpg',
      'https://b/w_400,h_300/y.jpg',
      'https://c/z.jpg',
    ]);
  });

  it('returns nothing for blank input', () => {
    expect(splitLinks('  \n \t ')).toEqual([]);
  });
});

describe('addLinks', () => {
  it('adds valid https links to the end', () => {
    const result = addLinks([img('a')], 'https://example.com/b.jpg\nhttps://example.com/c.jpg');
    expect(result.added).toBe(2);
    expect(urls(result.list)).toEqual(['a', 'b', 'c']);
    expect(result.rejected).toEqual([]);
    expect(result.list.every((i) => i.publicId === null)).toBe(true);
  });

  it('rejects links that are not https URLs', () => {
    const result = addLinks([], 'http://example.com/a.jpg javascript:alert(1) not-a-url ftp://x/y.jpg');
    expect(result.added).toBe(0);
    expect(result.rejected.map((r) => r.reason)).toEqual(['invalid', 'invalid', 'invalid', 'invalid']);
    expect(result.list).toEqual([]);
  });

  it('rejects duplicates already in the list and within the same paste', () => {
    const result = addLinks([img('a')], 'https://example.com/a.jpg https://example.com/b.jpg https://example.com/b.jpg');
    expect(urls(result.list)).toEqual(['a', 'b']);
    expect(result.rejected).toEqual([
      { value: 'https://example.com/a.jpg', reason: 'duplicate' },
      { value: 'https://example.com/b.jpg', reason: 'duplicate' },
    ]);
  });

  it('stops at the limit and reports the extras', () => {
    const start = Array.from({ length: 9 }, (_, i) => img(i));
    const result = addLinks(start, 'https://example.com/x.jpg https://example.com/y.jpg https://example.com/z.jpg');
    expect(result.list).toHaveLength(10);
    expect(result.added).toBe(1);
    expect(result.rejected.map((r) => r.reason)).toEqual(['limit', 'limit']);
  });

  it('rejects very long links', () => {
    const long = `https://example.com/${'a'.repeat(2100)}.jpg`;
    expect(addLinks([], long).rejected[0].reason).toBe('invalid');
  });

  it('respects a custom maximum', () => {
    expect(addLinks([], 'https://e.com/1 https://e.com/2 https://e.com/3', 2).list).toHaveLength(2);
  });
});

describe('addUploaded', () => {
  it('appends an uploaded photo with its public id', () => {
    const out = addUploaded([img('a')], img('b', 'fat-rahz/x/b'));
    expect(out).toHaveLength(2);
    expect(out[1].publicId).toBe('fat-rahz/x/b');
  });

  it('refuses a duplicate or anything beyond the limit', () => {
    expect(addUploaded([img('a')], img('a'))).toHaveLength(1);
    const full = Array.from({ length: 10 }, (_, i) => img(i));
    expect(addUploaded(full, img('extra'))).toHaveLength(10);
  });
});

describe('pairImages / serializeImages', () => {
  const cloud = (id: string) => `https://res.cloudinary.com/demo/image/upload/v1/${id}.jpg`;

  it('matches uploaded ids to their URLs and leaves pasted links unpaired', () => {
    const list = pairImages(
      [cloud('fat-rahz/production/abc'), 'https://example.com/pasted.jpg', cloud('fat-rahz/production/def')],
      ['fat-rahz/production/def', 'fat-rahz/production/abc']
    );
    expect(list.map((i) => i.publicId)).toEqual(['fat-rahz/production/abc', null, 'fat-rahz/production/def']);
  });

  it('uses each id once', () => {
    const list = pairImages([cloud('fat-rahz/p/abc'), cloud('fat-rahz/p/abc-copy')], ['fat-rahz/p/abc']);
    expect(list.filter((i) => i.publicId).length).toBe(1);
  });

  it('serialises the order and only the uploaded ids', () => {
    const list = [img('a', 'fat-rahz/p/a'), img('b'), img('c', 'fat-rahz/p/c')];
    expect(serializeImages(list)).toEqual({
      imageUrls: ['https://example.com/a.jpg', 'https://example.com/b.jpg', 'https://example.com/c.jpg'],
      cloudinaryPublicIds: ['fat-rahz/p/a', 'fat-rahz/p/c'],
    });
  });

  it('round-trips through pairImages', () => {
    const list = [
      { url: cloud('fat-rahz/p/a'), publicId: 'fat-rahz/p/a' },
      { url: 'https://example.com/b.jpg', publicId: null },
    ];
    const { imageUrls, cloudinaryPublicIds } = serializeImages(list);
    expect(pairImages(imageUrls, cloudinaryPublicIds)).toEqual(list);
  });
});

describe('removedPublicIds', () => {
  it('returns only stored uploads that are no longer present', () => {
    expect(removedPublicIds(['a', 'b', 'c'], ['b'])).toEqual(['a', 'c']);
  });

  it('returns nothing when nothing was removed or added', () => {
    expect(removedPublicIds(['a'], ['a', 'b'])).toEqual([]);
    expect(removedPublicIds([], ['a'])).toEqual([]);
  });

  it('ignores blank ids', () => {
    expect(removedPublicIds(['', 'a'], [])).toEqual(['a']);
  });
});

import { describe, it, expect } from 'vitest';
import { MAX_IMAGES, resolveImageUrls } from '@/lib/images';

describe('resolveImageUrls', () => {
  it('returns image_urls in order', () => {
    expect(resolveImageUrls({ image_urls: ['https://a/1.jpg', 'https://a/2.jpg'] })).toEqual([
      'https://a/1.jpg',
      'https://a/2.jpg',
    ]);
  });

  it('prefers image_urls over the legacy column', () => {
    expect(resolveImageUrls({ image_urls: ['https://a/new.jpg'], image_url: 'https://a/old.jpg' })).toEqual([
      'https://a/new.jpg',
    ]);
  });

  it('falls back to the legacy image_url when the list is missing, null or empty', () => {
    expect(resolveImageUrls({ image_url: 'https://a/old.jpg' })).toEqual(['https://a/old.jpg']);
    expect(resolveImageUrls({ image_urls: null, image_url: 'https://a/old.jpg' })).toEqual(['https://a/old.jpg']);
    expect(resolveImageUrls({ image_urls: [], image_url: 'https://a/old.jpg' })).toEqual(['https://a/old.jpg']);
  });

  it('drops blank and null entries', () => {
    expect(resolveImageUrls({ image_urls: ['', null, '  ', 'https://a/1.jpg'] })).toEqual(['https://a/1.jpg']);
  });

  it('returns an empty list when nothing is available', () => {
    expect(resolveImageUrls({})).toEqual([]);
    expect(resolveImageUrls({ image_urls: [], image_url: '' })).toEqual([]);
    expect(resolveImageUrls({ image_urls: [null], image_url: null })).toEqual([]);
  });

  it('allows up to ten photos, matching the database constraint', () => {
    expect(MAX_IMAGES).toBe(10);
  });
});

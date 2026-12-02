/**
 * Pure helpers for the admin photo manager. No React, no I/O, so the ordering and validation
 * rules are unit tested. The first photo in the list is the cover.
 */
import { MAX_IMAGES } from '@/lib/images';
import { isHttpsUrl } from '@/lib/media';

export interface GalleryImage {
  url: string;
  /** Cloudinary public id when the file was uploaded through the admin; null for pasted links. */
  publicId: string | null;
}

/** Longest link accepted (matches the form validation). */
export const MAX_URL_LENGTH = 2000;

/** Moves one photo; out-of-range indexes return the list unchanged. Never mutates. */
export function moveImage<T>(list: readonly T[], from: number, to: number): T[] {
  const copy = [...list];
  if (from === to || from < 0 || to < 0 || from >= copy.length || to >= copy.length) return copy;
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export const moveEarlier = <T>(list: readonly T[], index: number): T[] => moveImage(list, index, index - 1);
export const moveLater = <T>(list: readonly T[], index: number): T[] => moveImage(list, index, index + 1);

/** Makes the photo at `index` the cover (first position), keeping the others in order. */
export const makeCover = <T>(list: readonly T[], index: number): T[] => moveImage(list, index, 0);

export function removeImage<T>(list: readonly T[], index: number): T[] {
  return list.filter((_, i) => i !== index);
}

/** Splits pasted text into links. Whitespace separates them (commas can occur inside URLs). */
export function splitLinks(raw: string): string[] {
  return raw.split(/\s+/).map((s) => s.trim()).filter(Boolean);
}

export type RejectReason = 'invalid' | 'duplicate' | 'limit';

export interface AddLinksResult {
  list: GalleryImage[];
  added: number;
  rejected: { value: string; reason: RejectReason }[];
}

/**
 * Adds pasted links to the end of the list. Each link must be a valid https URL, not already in
 * the list (or earlier in the same paste), and the total may not exceed `max`.
 */
export function addLinks(
  list: readonly GalleryImage[],
  raw: string,
  max: number = MAX_IMAGES
): AddLinksResult {
  const next = [...list];
  const seen = new Set(list.map((i) => i.url));
  const rejected: AddLinksResult['rejected'] = [];
  let added = 0;

  for (const value of splitLinks(raw)) {
    if (!isHttpsUrl(value) || value.length > MAX_URL_LENGTH) {
      rejected.push({ value, reason: 'invalid' });
    } else if (seen.has(value)) {
      rejected.push({ value, reason: 'duplicate' });
    } else if (next.length >= max) {
      rejected.push({ value, reason: 'limit' });
    } else {
      next.push({ url: value, publicId: null });
      seen.add(value);
      added++;
    }
  }
  return { list: next, added, rejected };
}

/** Appends an uploaded photo; returns the list unchanged when it would exceed the limit. */
export function addUploaded(
  list: readonly GalleryImage[],
  image: GalleryImage,
  max: number = MAX_IMAGES
): GalleryImage[] {
  if (list.length >= max || list.some((i) => i.url === image.url)) return [...list];
  return [...list, image];
}

/**
 * Rebuilds the photo list for the edit form from the stored columns. A public id belongs to the
 * photo whose URL contains it; each id is used at most once. Photos with no matching id are
 * pasted links.
 */
export function pairImages(urls: readonly string[], publicIds: readonly string[]): GalleryImage[] {
  const unused = new Set(publicIds);
  return urls.map((url) => {
    for (const id of unused) {
      if (id && url.includes(id)) {
        unused.delete(id);
        return { url, publicId: id };
      }
    }
    return { url, publicId: null };
  });
}

/** The two values the form submits: ordered links, and the ids of the uploaded subset. */
export function serializeImages(list: readonly GalleryImage[]): {
  imageUrls: string[];
  cloudinaryPublicIds: string[];
} {
  return {
    imageUrls: list.map((i) => i.url),
    cloudinaryPublicIds: list.flatMap((i) => (i.publicId ? [i.publicId] : [])),
  };
}

/** Uploaded files that were stored before but are no longer in the list: delete from Cloudinary. */
export function removedPublicIds(previous: readonly string[], next: readonly string[]): string[] {
  const keep = new Set(next);
  return previous.filter((id) => id && !keep.has(id));
}

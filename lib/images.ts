/** Maximum photos per product or ready-stock bag. Mirrors the database CHECK constraint. */
export const MAX_IMAGES = 10;

interface ImageColumns {
  image_urls?: readonly (string | null)[] | null;
  /** Legacy single-image column, kept in sync by a database trigger until it is dropped. */
  image_url?: string | null;
}

/**
 * The ordered photo list for a database row; the first entry is the cover.
 * Blank entries are ignored. Falls back to the legacy `image_url` when `image_urls` is missing
 * or empty, so pages keep working if the code is deployed before the migration.
 */
export function resolveImageUrls(row: ImageColumns): string[] {
  const urls = (row.image_urls ?? []).filter(
    (u): u is string => typeof u === 'string' && u.trim() !== ''
  );
  if (urls.length > 0) return urls;
  return typeof row.image_url === 'string' && row.image_url.trim() !== '' ? [row.image_url] : [];
}

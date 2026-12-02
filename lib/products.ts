import type { Json, ProductOptionRow, ProductRow } from '@/lib/supabase/database.types';
import { createAnonClient } from '@/lib/supabase/anon';
import { CACHE_TAGS, createCachedFetch } from '@/lib/cached-fetch';
import { formatMyr } from '@/lib/money';
import { errorMessage } from '@/lib/log';
import { resolveImageUrls } from '@/lib/images';

/**
 * A selectable option of a pre-order product: a size (S, M, L), a material (Kain Batik, Kain Pelikat)
 * or any other choice. Products with no options have nothing to choose.
 */
export interface ProductOption {
  id: string;
  label: string;
  /** Overrides the product price for this option when not null. */
  priceMyr: number | null;
  sortOrder: number;
}

/** UI contract for a pre-order product. Stable shape consumed by all components/pages. */
export interface Product {
  id: string;
  name: string;
  descriptionEn: string;
  descriptionMs: string;
  /** Display string derived from priceMyr, e.g. "RM 480". */
  price: string;
  priceMyr: number;
  bg: string;
  gridClass: string;
  aspectClass: string;
  /** Ordered photos; the first is the cover. Always has at least one entry for a valid row. */
  imageUrls: string[];
  /** The cover photo, imageUrls[0] (empty string only if the row has no image at all). */
  imageUrl: string;
  /** Optional spec list (material, lining, dimensions...). */
  details: Record<string, string> | null;
  options: ProductOption[];
}

/** Row as returned by `select('*, product_options(*)')`. */
export type ProductRowWithOptions = ProductRow & {
  product_options?: ProductOptionRow[] | null;
};

function parseDetails(value: Json | null | undefined): Record<string, string> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const entries = Object.entries(value).filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].trim() !== ''
  );
  return entries.length > 0 ? Object.fromEntries(entries) : null;
}

export function mapOptionRow(row: ProductOptionRow): ProductOption {
  return {
    id: row.id,
    label: row.label,
    priceMyr: row.price_override_myr === null ? null : Number(row.price_override_myr),
    sortOrder: row.sort_order,
  };
}

/** Pure mapping from a snake_case DB row to the camelCase Product. No I/O, no mutation. */
export function mapRowToProduct(row: ProductRowWithOptions): Product {
  const priceMyr = Number(row.price_myr);
  const imageUrls = resolveImageUrls(row);
  const options = (row.product_options ?? [])
    .filter((o) => o.is_active)
    .map(mapOptionRow)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label));
  return {
    id: row.id,
    name: row.name,
    // Either language may be missing; '' means "not provided" (see pickLocalized).
    descriptionEn: row.description_en ?? '',
    descriptionMs: row.description_ms ?? '',
    price: formatMyr(priceMyr),
    priceMyr,
    bg: row.bg,
    gridClass: row.grid_class,
    aspectClass: row.aspect_class,
    imageUrls,
    imageUrl: imageUrls[0] ?? '',
    details: parseDetails(row.details),
    options,
  };
}

const REVALIDATE_SECONDS = 3600;
const cachedFetch = createCachedFetch({
  tags: [CACHE_TAGS.products],
  revalidate: REVALIDATE_SECONDS,
});

function logError(context: string, err: unknown): void {
  // Log message only; never include env values or keys.
  console.error(`[products] ${context}: ${errorMessage(err)}`);
}

/** All published products ordered by sort_order asc, then id asc. Returns [] on any failure. */
export async function fetchProducts(): Promise<Product[]> {
  try {
    const supabase = createAnonClient({ fetch: cachedFetch });
    const { data, error } = await supabase
      .from('products')
      .select('*, product_options(*)')
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true });
    if (error) {
      logError('fetchProducts failed', error);
      return [];
    }
    return ((data ?? []) as ProductRowWithOptions[]).map(mapRowToProduct);
  } catch (err) {
    logError('fetchProducts failed', err);
    return [];
  }
}

/** Single published product by id. Returns undefined on miss or any failure. */
export async function fetchProductById(
  id: string
): Promise<Product | undefined> {
  try {
    const supabase = createAnonClient({ fetch: cachedFetch });
    const { data, error } = await supabase
      .from('products')
      .select('*, product_options(*)')
      .eq('id', id)
      .maybeSingle();
    if (error) {
      logError('fetchProductById failed', error);
      return undefined;
    }
    return data ? mapRowToProduct(data as ProductRowWithOptions) : undefined;
  } catch (err) {
    logError('fetchProductById failed', err);
    return undefined;
  }
}

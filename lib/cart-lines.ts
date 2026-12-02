import type { Product, ProductOption } from '@/lib/products';
import type { ReadyStockItem } from '@/lib/ready-stock';
import { fromSen, toSen } from '@/lib/money';

/** Made-to-order line: quantity N, optional option (size, material, ...). */
export interface PreorderLine {
  kind: 'preorder';
  key: string;
  productId: string;
  name: string;
  descriptionEn: string;
  descriptionMs: string;
  imageUrl: string;
  optionId: string | null;
  optionLabel: string | null;
  /** Price at the time it was added to the cart. */
  unitPriceMyr: number;
  quantity: number;
}

/** One specific, one-of-a-kind bag. Quantity is always 1. */
export interface ReadyStockLine {
  kind: 'ready';
  key: string;
  itemId: string;
  code: string;
  name: string;
  descriptionEn: string;
  descriptionMs: string;
  imageUrl: string;
  sizeLabel: string | null;
  unitPriceMyr: number;
  quantity: 1;
}

export type CartLine = PreorderLine | ReadyStockLine;

const VARIANT_LABELS = {
  en: { size: 'Size', option: 'Option' },
  ms: { size: 'Saiz', option: 'Pilihan' },
} as const;

/**
 * The customer's choice on a line, labelled for the language: "Option: Kain Pelikat" for a
 * pre-order line, "Size: Medium" for a ready-stock bag, or null when there is nothing to show.
 */
export function variantText(line: CartLine, lang: 'en' | 'ms'): string | null {
  const labels = VARIANT_LABELS[lang];
  if (line.kind === 'preorder') return line.optionLabel ? `${labels.option}: ${line.optionLabel}` : null;
  return line.sizeLabel ? `${labels.size}: ${line.sizeLabel}` : null;
}
export const preorderKey = (productId: string, optionId: string | null): string =>
  `po:${productId}:${optionId ?? 'none'}`;

export const readyKey = (itemId: string): string => `rs:${itemId}`;

/** Price of a product for the chosen option (the option's own price wins when set). */
export function unitPriceFor(product: Product, option: ProductOption | null): number {
  return option?.priceMyr ?? product.priceMyr;
}

export function buildPreorderLine(
  product: Product,
  option: ProductOption | null,
  quantity = 1
): PreorderLine {
  return {
    kind: 'preorder',
    key: preorderKey(product.id, option?.id ?? null),
    productId: product.id,
    name: product.name,
    descriptionEn: product.descriptionEn,
    descriptionMs: product.descriptionMs,
    imageUrl: product.imageUrl,
    optionId: option?.id ?? null,
    optionLabel: option?.label ?? null,
    unitPriceMyr: unitPriceFor(product, option),
    quantity: Math.max(1, Math.floor(quantity)),
  };
}

export function buildReadyStockLine(item: ReadyStockItem): ReadyStockLine {
  return {
    kind: 'ready',
    key: readyKey(item.id),
    itemId: item.id,
    code: item.code,
    name: item.name,
    descriptionEn: item.descriptionEn ?? '',
    descriptionMs: item.descriptionMs ?? '',
    imageUrl: item.imageUrl,
    sizeLabel: item.sizeLabel,
    unitPriceMyr: item.priceMyr,
    quantity: 1,
  };
}

/** Adds a line. Pre-order lines merge by key; a ready-stock bag can only be added once. */
export function addLine(lines: CartLine[], line: CartLine): CartLine[] {
  const existing = lines.find((l) => l.key === line.key);
  if (!existing) return [...lines, line];
  if (existing.kind === 'ready' || line.kind === 'ready') return lines;
  return lines.map((l) =>
    l.key === line.key && l.kind === 'preorder'
      ? { ...l, quantity: l.quantity + line.quantity }
      : l
  );
}

export function removeLine(lines: CartLine[], key: string): CartLine[] {
  return lines.filter((l) => l.key !== key);
}

/** Sets a pre-order quantity (<= 0 removes the line). Ready-stock quantity never changes. */
export function setLineQuantity(lines: CartLine[], key: string, quantity: number): CartLine[] {
  if (quantity <= 0) return removeLine(lines, key);
  return lines.map((l) =>
    l.key === key && l.kind === 'preorder' ? { ...l, quantity: Math.floor(quantity) } : l
  );
}

export function lineTotalMyr(line: CartLine): number {
  return fromSen(toSen(line.unitPriceMyr) * line.quantity);
}

export function subtotalMyr(lines: CartLine[]): number {
  return fromSen(lines.reduce((sum, l) => sum + toSen(l.unitPriceMyr) * l.quantity, 0));
}

export function totalQuantity(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.quantity, 0);
}

export function hasPreorderLine(lines: CartLine[]): boolean {
  return lines.some((l) => l.kind === 'preorder');
}

export function readyStockIds(lines: CartLine[]): string[] {
  return lines.flatMap((l) => (l.kind === 'ready' ? [l.itemId] : []));
}

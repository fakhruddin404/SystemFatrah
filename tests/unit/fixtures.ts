import type { Product, ProductOption } from '@/lib/products';
import type { ReadyStockItem } from '@/lib/ready-stock';

export const OPTION_SMALL: ProductOption = { id: 'opt-s', label: 'Small', priceMyr: null, sortOrder: 0 };
export const OPTION_LARGE: ProductOption = { id: 'opt-l', label: 'Large', priceMyr: 680, sortOrder: 1 };

/** Pre-order product with nothing to choose. */
export const product: Product = {
  id: 'p1',
  name: 'Batik Tote Indigo',
  descriptionEn: 'Indigo & rust tote',
  descriptionMs: 'Beg tote indigo & karat',
  price: 'RM 480',
  priceMyr: 480,
  bg: '#8B3A3A',
  gridClass: 'col-span-1 lg:col-span-3',
  aspectClass: 'aspect-[4/5]',
  imageUrls: [
    'https://res.cloudinary.com/demo/image/upload/p1.jpg',
    'https://res.cloudinary.com/demo/image/upload/p1-side.jpg',
    'https://res.cloudinary.com/demo/image/upload/p1-inside.jpg',
  ],
  imageUrl: 'https://res.cloudinary.com/demo/image/upload/p1.jpg',
  details: null,
  options: [],
};

export const OPTION_BATIK: ProductOption = { id: 'opt-batik', label: 'Kain Batik', priceMyr: null, sortOrder: 0 };
export const OPTION_PELIKAT: ProductOption = { id: 'opt-pelikat', label: 'Kain Pelikat', priceMyr: 520, sortOrder: 1 };

/** Pre-order product that varies by material rather than size; Kain Pelikat costs more. */
export const materialProduct: Product = {
  ...product,
  id: 'p6',
  name: 'Sarung Tote',
  price: 'RM 480',
  priceMyr: 480,
  options: [OPTION_BATIK, OPTION_PELIKAT],
};

/** Pre-order product with two size options; Large costs more. */
export const sizedProduct: Product = {
  ...product,
  id: 'p4',
  name: 'Kembara Weekender',
  price: 'RM 620',
  priceMyr: 620,
  options: [OPTION_SMALL, OPTION_LARGE],
};

export const readyItem: ReadyStockItem = {
  id: '11111111-1111-4111-8111-111111111111',
  code: 'RS-0042',
  name: 'Pesisir Sling',
  descriptionEn: 'A one-of-a-kind sling',
  descriptionMs: 'Beg sandang satu-satunya',
  price: 'RM 180',
  priceMyr: 180,
  sizeLabel: 'Medium',
  imageUrls: [
    'https://res.cloudinary.com/demo/image/upload/rs42.jpg',
    'https://res.cloudinary.com/demo/image/upload/rs42-back.jpg',
  ],
  imageUrl: 'https://res.cloudinary.com/demo/image/upload/rs42.jpg',
};

export const readyItemOneSize: ReadyStockItem = {
  ...readyItem,
  id: '22222222-2222-4222-8222-222222222222',
  code: 'RS-0043',
  name: 'Malam Clutch',
  priceMyr: 90,
  price: 'RM 90',
  sizeLabel: null,
  imageUrls: ['https://res.cloudinary.com/demo/image/upload/rs43.jpg'],
  imageUrl: 'https://res.cloudinary.com/demo/image/upload/rs43.jpg',
};

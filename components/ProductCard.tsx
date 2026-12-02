'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import MediaImage from '@/components/MediaImage';
import StatusBadge, { type BadgeVariant } from '@/components/StatusBadge';

export interface ProductCardProps {
  href: string;
  imageUrl: string;
  name: string;
  /** Short line under the name (description, size or code). */
  description: string;
  price: string;
  badge: BadgeVariant;
  /** Number of photos; a small indicator is shown when there is more than one. */
  imageCount?: number;
  /** Layout classes for the card wrapper (grid placement). */
  className?: string;
  aspectClass?: string;
  /** Hover actions, e.g. an add-to-cart button. */
  children?: ReactNode;
}

/**
 * Shared card for both catalogs: square corners, hairline ink border, a status
 * badge and a stretched link so the whole image is tappable.
 */
export default function ProductCard({
  href,
  imageUrl,
  name,
  description,
  price,
  badge,
  imageCount = 1,
  className = '',
  aspectClass = 'aspect-[4/5]',
  children,
}: ProductCardProps) {
  const { lang } = useLanguage();
  const { ref, isVisible } = useScrollReveal(0.1);
  const viewLabel = lang === 'en' ? 'View Product' : 'Lihat Produk';

  return (
    <div
      ref={ref}
      className={`flex min-w-0 flex-col group ${className} transition-all duration-700 ease-out translate-y-8 opacity-0 ${isVisible ? '!translate-y-0 !opacity-100' : ''}`}
    >
      <div className={`relative overflow-hidden bg-mist border border-silver mb-4 ${aspectClass}`}>
        <MediaImage
          src={imageUrl}
          alt={name}
          fill
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          sizes="(max-width: 1024px) 50vw, 33vw"
        />

        <div className="absolute left-3 top-3">
          <StatusBadge variant={badge} />
        </div>

        {imageCount > 1 ? (
          <span
            role="img"
            data-testid="photo-count"
            aria-label={lang === 'en' ? `${imageCount} photos`  : `${imageCount} foto`}
            className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 bg-midnight/80 px-2 py-1 text-[11px] font-semibold leading-none text-mist"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
              <circle cx="12" cy="13" r="3" />
            </svg>
            <span aria-hidden="true">{imageCount}</span>
          </span>
        ) : null}

        {/* One stretched link per card keeps the whole image tappable. */}
        <Link href={href} aria-label={`${viewLabel}: ${name}`} className="absolute inset-0 z-10" />

        {/*
          The overlay sits above the stretched link (z-20 > z-10) but ignores pointer events, so
          taps fall through to the link. Only the action button takes clicks, and only on devices
          that can hover; on touch screens a tap always opens the product page.
        */}
        <div className="pointer-events-none absolute inset-0 z-20 bg-midnight/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-2.5">
          <span className="bg-mist text-midnight font-medium text-sm py-2 px-6">{viewLabel}</span>
          {children ? (
            <div className="pointer-events-none [@media(hover:hover)]:pointer-events-auto">{children}</div>
          ) : null}
        </div>
      </div>
      <h3 className="mb-1.5 break-words font-serif text-[17px] font-medium leading-snug sm:text-[19px]">{name}</h3>
      {/* Wraps instead of overflowing: on narrow cards the price drops below the description. */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-sm text-steel">
        <span className="min-w-0 break-words">{description}</span>
        <span className="whitespace-nowrap font-medium text-midnight">{price}</span>
      </div>
    </div>
  );
}

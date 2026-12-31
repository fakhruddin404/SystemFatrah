'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import MediaImage from '@/components/MediaImage';

/** Minimum horizontal travel (px) for a touch gesture to count as a swipe. */
const SWIPE_THRESHOLD = 40;

function Chevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={direction === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
    </svg>
  );
}

export interface ImageGalleryProps {
  /** Ordered photos; the first is shown first. */
  images: string[];
  /** Name of the item, used for alt text. */
  alt: string;
  aspectClass?: string;
}

/**
 * Product gallery: a large preview with clickable thumbnails, previous/next buttons, keyboard
 * arrows, swipe on touch screens and a "2 / 5" counter. Render it with `key={itemId}` so it
 * starts at the first photo whenever the customer moves to another item.
 */
export default function ImageGallery({ images, alt, aspectClass = 'aspect-[4/5]' }: ImageGalleryProps) {
  const { lang } = useLanguage();
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const shownIndex = useRef(0);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const count = images.length;
  const current = Math.min(index, Math.max(count - 1, 0));
  const multiple = count > 1;

  const goTo = (i: number) => setIndex(((i % count) + count) % count);
  const next = () => goTo(current + 1);
  const prev = () => goTo(current - 1);

  // Keep the selected thumbnail visible in the strip. Only when the photo changes: doing it on
  // load would scroll the whole page down to the thumbnails.
  useEffect(() => {
    if (shownIndex.current === current) return;
    shownIndex.current = current;
    const el = thumbRefs.current[current];
    if (multiple && el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    }
  }, [current, multiple]);

  if (count === 0) {
    return <div className={`relative border border-silver bg-midnight/5 ${aspectClass}`} aria-hidden="true" />;
  }

  const t = {
    region: lang === 'en' ? `${alt} photos` : `Foto ${alt}`,
    prev: lang === 'en' ? 'Previous photo' : 'Foto sebelumnya',
    next: lang === 'en' ? 'Next photo' : 'Foto seterusnya',
    thumb: (i: number) =>
      lang === 'en' ? `Show photo ${i + 1} of ${count}` : `Papar foto ${i + 1} daripada ${count}`,
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!multiple) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      prev();
    }
  };

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartX.current;
    touchStartX.current = null;
    const end = event.changedTouches[0]?.clientX;
    if (!multiple || start === null || end === undefined) return;
    const delta = end - start;
    if (Math.abs(delta) < SWIPE_THRESHOLD) return;
    if (delta < 0) next();
    else prev();
  };

  const mainAlt = multiple ? `${alt} (${current + 1}/${count})` : alt;

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={t.region}
      data-testid="image-gallery"
      tabIndex={multiple ? 0 : undefined}
      onKeyDown={onKeyDown}
      className="space-y-3 outline-offset-4"
    >
      <div
        className={`relative touch-pan-y select-none overflow-hidden border border-silver bg-midnight/5 ${aspectClass}`}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <MediaImage
          key={images[current]}
          src={images[current]}
          alt={mainAlt}
          fill
          priority={current === 0}
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 50vw"
          data-testid="gallery-main-image"
        />

        {multiple ? (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label={t.prev}
              className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-silver bg-mist/90 text-midnight transition-colors hover:bg-mist sm:left-3"
            >
              <Chevron direction="left" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={t.next}
              className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-silver bg-mist/90 text-midnight transition-colors hover:bg-mist sm:right-3"
            >
              <Chevron direction="right" />
            </button>
            <span
              aria-live="polite"
              data-testid="gallery-counter"
              className="absolute bottom-2 right-2 bg-midnight/80 px-2.5 py-1 text-xs font-semibold tabular-nums text-mist sm:bottom-3 sm:right-3"
            >
              {current + 1} / {count}
            </span>
          </>
        ) : null}
      </div>

      {multiple ? (
        <div
          className="-mx-1 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-1"
          data-testid="gallery-thumbnails"
        >
          {images.map((src, i) => {
            const selected = i === current;
            return (
              <button
                key={`${src}-${i}`}
                ref={(el) => {
                  thumbRefs.current[i] = el;
                }}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={t.thumb(i)}
                aria-current={selected ? 'true' : undefined}
                className={`relative h-20 w-16 flex-none snap-start overflow-hidden border-2 transition-opacity sm:h-24 sm:w-20 ${
                  selected ? 'border-deep' : 'border-silver opacity-75 hover:opacity-100'
                }`}
              >
                <MediaImage src={src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

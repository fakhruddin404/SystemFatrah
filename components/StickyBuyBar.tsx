'use client';

import { useEffect, useState, type RefObject } from 'react';

/**
 * Phone and tablet bar with the price and the main button. It shows only while the page's own
 * button (`watch`) is off screen, so the customer never sees two of the same button at once.
 */
export default function StickyBuyBar({
  watch,
  price,
  label,
  onClick,
}: {
  watch: RefObject<HTMLElement>;
  price: string;
  label: string;
  onClick: () => void;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = watch.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting));
    observer.observe(target);
    return () => observer.disconnect();
  }, [watch]);

  if (!visible) return null;

  return (
    <div
      data-testid="sticky-buy-bar"
      className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-silver bg-mist px-6 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] lg:hidden"
    >
      <span className="font-serif text-xl text-midnight">{price}</span>
      <button
        type="button"
        onClick={onClick}
        className="min-h-[48px] max-w-[240px] flex-1 bg-deep px-5 text-sm font-medium tracking-wide text-mist transition-colors hover:bg-dusk"
      >
        {label}
      </button>
    </div>
  );
}

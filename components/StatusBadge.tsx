'use client';

import { useLanguage } from '@/context/LanguageContext';

export type BadgeVariant = 'ready' | 'preorder';

const LABELS: Record<BadgeVariant, { en: string; ms: string }> = {
  ready: { en: 'Ready Stock', ms: 'Stok Sedia Ada' },
  preorder: { en: 'Pre-Order', ms: 'Pra-Tempah' },
};

const STYLES: Record<BadgeVariant, string> = {
  // Solid Deep Slate for one-of-a-kind bags that are ready to go. The faint Mist ring keeps it
  // readable on dark photos.
  ready: 'bg-deep text-mist border border-deep ring-1 ring-mist/50',
  // Cool Silver outline for made-to-order designs (secondary badge).
  preorder: 'bg-mist/90 text-dusk border border-silver',
};

export default function StatusBadge({
  variant,
  className = '',
}: {
  variant: BadgeVariant;
  className?: string;
}) {
  const { lang } = useLanguage();
  return (
    <span
      data-variant={variant}
      className={`inline-block px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] leading-none ${STYLES[variant]} ${className}`}
    >
      {LABELS[variant][lang]}
    </span>
  );
}

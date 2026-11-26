'use client';

import { useLanguage } from '@/context/LanguageContext';
import WarningIcon from '@/components/WarningIcon';

/** Shown when ready-stock bags sold while they were in a customer's cart. */
export default function UnavailableNotice({ names }: { names: string[] }) {
  const { lang } = useLanguage();
  if (names.length === 0) return null;
  const list = names.join(', ');

  return (
    <div
      role="alert"
      className="mb-3 flex items-start gap-2 border-l-4 border-midnight bg-midnight/5 p-3 text-sm font-semibold text-midnight"
    >
      <WarningIcon className="mt-0.5 h-4 w-4 flex-none" />
      <span>
        {lang === 'en'
          ? `${list} just sold and was removed from your cart. Please review your order and try again.`
          : `${list} baru sahaja terjual dan telah dikeluarkan daripada troli anda. Sila semak pesanan anda dan cuba lagi.`}
      </span>
    </div>
  );
}

'use client';

import { useLanguage } from '@/context/LanguageContext';
import { pickLocalized } from '@/lib/localized';

/**
 * A paragraph in the active language, falling back to the other one when it is blank.
 * Renders nothing when both are blank. Lets server-rendered pages follow the EN/BM toggle.
 */
export default function LocalizedText({
  en,
  ms,
  className,
  testId,
}: {
  en: string | null | undefined;
  ms: string | null | undefined;
  className?: string;
  testId?: string;
}) {
  const { lang } = useLanguage();
  const text = pickLocalized(en, ms, lang);
  if (text === '') return null;
  return (
    <p className={className} data-testid={testId}>
      {text}
    </p>
  );
}

'use client';

import { useLanguage } from '@/context/LanguageContext';

export default function Banner() {
  const { t } = useLanguage();

  return (
    <section data-testid="banner" className="on-dark bg-midnight text-mist py-14 sm:py-[70px] lg:py-[110px] text-center">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <p className="font-serif italic font-normal text-[clamp(22px,3vw,36px)] leading-[1.4] max-w-[780px] mx-auto mb-5">
          {t('bannerQuote')}
        </p>
        <div className="font-sans not-italic text-[13px] text-silver tracking-[0.05em]">
          {t('bannerAttribution')}
        </div>
      </div>
    </section>
  );
}

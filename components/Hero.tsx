'use client';

import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section className="flex flex-col lg:flex-row items-stretch">
      <div className="flex-none lg:flex-[0_0_46%] flex flex-col justify-center px-6 py-10 sm:px-10 lg:py-[60px] lg:pl-10 lg:pr-[60px] xl:pl-[calc(50vw-600px)] order-2 lg:order-1">
        <div className="text-[12px] sm:text-[13px] tracking-[0.06em] text-deep font-semibold mb-4 sm:mb-[22px] uppercase">
          {t('heroEyebrow')}
        </div>
        <h1 className="font-serif text-[clamp(34px,5vw,64px)] font-medium leading-[1.05] tracking-[-0.01em] mb-5 sm:mb-[26px]">
          {t('heroHeadline')}
        </h1>
        <p className="text-[16px] sm:text-[17px] leading-[1.7] text-steel max-w-[34rem] mb-8 sm:mb-[36px]">
          {t('heroSubhead')}
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/pre-order"
            className="inline-flex min-h-[48px] items-center justify-center gap-2.5 bg-deep text-mist py-[15px] px-[30px] text-sm font-medium border border-deep transition-colors duration-300 hover:bg-dusk"
          >
            {t('heroCta')}
          </Link>
          <Link
            href="/ready-stock"
            className="inline-flex min-h-[48px] items-center justify-center gap-2.5 bg-transparent text-midnight py-[15px] px-[30px] text-sm font-medium border border-midnight transition-colors duration-300 hover:bg-deep hover:text-mist"
          >
            {t('heroCtaSecondary')}
          </Link>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="on-dark flex-none lg:flex-[0_0_54%] relative overflow-hidden bg-gradient-to-br from-dusk via-deep to-midnight h-[56vw] min-h-[240px] max-h-[420px] lg:max-h-none lg:min-h-[560px] lg:h-auto order-1 lg:order-2"
      >
        {/* Placeholder motif drawn only in palette colours; swap for editorial photography when available. */}
        <svg
          viewBox="0 0 700 640"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
        >
          <defs>
            <pattern id="batikMotif" width="140" height="140" patternUnits="userSpaceOnUse">
              <circle cx="70" cy="70" r="2" className="fill-mist" opacity="0.5" />
              <path d="M70 30 C90 45, 90 65, 70 80 C50 65, 50 45, 70 30 Z" fill="none" className="stroke-mist" strokeWidth="1.2" opacity="0.45" />
              <path d="M20 20 C35 20 35 35 20 35 C5 35 5 20 20 20 Z" fill="none" className="stroke-mist" strokeWidth="1" opacity="0.3" />
              <path d="M120 100 C135 100 135 115 120 115 C105 115 105 100 120 100 Z" fill="none" className="stroke-mist" strokeWidth="1" opacity="0.3" />
              <path d="M30 110 Q70 90 110 110" fill="none" className="stroke-mist" strokeWidth="1" opacity="0.25" />
            </pattern>
          </defs>
          <rect width="700" height="640" fill="url(#batikMotif)" />
          <circle cx="560" cy="120" r="150" className="fill-silver" opacity="0.18" />
          <circle cx="90" cy="520" r="200" className="fill-midnight" opacity="0.35" />
        </svg>
      </div>
    </section>
  );
}

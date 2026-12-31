'use client';

import Link from 'next/link';
import { getImageProps } from 'next/image';
import { useLanguage } from '@/context/LanguageContext';
import clothWide from '@/public/images/hero-batik-desktop.jpg';
import clothTall from '@/public/images/hero-batik-mobile.jpg';

/**
 * Home introduction over a full-width batik cloth. Phones get their own upright picture, lit at
 * the top so the text sits on the dark end; wide screens are lit on the right, beside the text.
 * Both pictures are rendered from the shop's motif by docs/prototypes/motif/render-kain.cjs.
 */
export default function Hero() {
  const { t } = useLanguage();
  const shared = { alt: '', sizes: '100vw', priority: true } as const;
  const { props: wide } = getImageProps({ ...shared, src: clothWide });
  const { props: tall } = getImageProps({ ...shared, src: clothTall });

  return (
    <section className="on-dark relative isolate flex min-h-[calc(100svh-64px)] items-end overflow-hidden bg-midnight text-mist sm:min-h-[calc(100svh-84px)] lg:max-h-[960px] lg:min-h-[max(600px,calc(100svh-84px))]">
      <picture>
        <source media="(min-width: 1024px)" srcSet={wide.srcSet} sizes="100vw" />
        <img {...tall} alt="" className="absolute inset-x-0 top-0 -z-20 h-[103%] w-full object-cover object-top lg:object-right" />
      </picture>
      {/* Deepens the picture's own shadow behind the text: from the left on wide screens; on phones the
          text block below carries its own, so it always covers exactly as much as the text needs. */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 -z-10 hidden w-[64%] bg-gradient-to-r from-midnight/95 via-midnight/80 via-60% to-transparent lg:block"
      />

      <div className="w-full bg-[linear-gradient(to_bottom,transparent,rgb(var(--color-midnight)/0.8)_6rem,rgb(var(--color-midnight)/0.92)_14rem,rgb(var(--color-midnight)))] pb-7 pt-24 sm:pb-14 sm:pt-32 lg:bg-none lg:pb-[min(5rem,8svh)] lg:pt-10">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <p className="mb-3 text-[12px] font-medium text-mist sm:mb-4 sm:text-[13px]">{t('heroEyebrow')}</p>
          <h1 className="mb-4 max-w-[40rem] font-serif text-[clamp(36px,min(11vw,8.5svh),64px)] font-normal leading-[0.98] tracking-[-0.02em] [text-wrap:balance] sm:mb-7 lg:text-[clamp(42px,min(6.2vw,10svh),88px)]">
            {t('heroHeadline')}
          </h1>
          <p className="mb-6 max-w-[33rem] text-[15px] leading-[1.55] text-mist sm:mb-9 sm:text-[16px] sm:leading-[1.7]">
            {t('heroSubhead')}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/pre-order"
              className="inline-flex min-h-[50px] flex-auto items-center justify-center whitespace-nowrap border border-mist bg-mist px-4 text-sm font-medium text-midnight transition-colors duration-300 hover:border-silver hover:bg-silver sm:flex-none sm:px-8"
            >
              {t('heroCta')}
            </Link>
            <Link
              href="/ready-stock"
              className="inline-flex min-h-[50px] flex-auto items-center justify-center whitespace-nowrap border border-mist/60 px-4 text-sm font-medium text-mist transition-colors duration-300 hover:border-mist hover:bg-mist hover:text-midnight sm:flex-none sm:px-8"
            >
              {t('heroCtaSecondary')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

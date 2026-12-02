'use client';

import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { SITE_NAME, SOCIAL_LINKS, whatsappUrl } from '@/lib/site';

const linkClass =
  'inline-flex min-h-[32px] items-center text-[14px] text-mist/80 hover:text-mist transition-colors';

function External({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {children}
    </a>
  );
}

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="on-dark bg-midnight text-mist py-14 sm:py-[72px] lg:py-[90px] lg:pb-[50px]">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row justify-between gap-10 lg:gap-[60px] pb-10 lg:pb-[60px] border-b border-mist/20 mb-[30px]">
          <div className="max-w-[360px]">
            <Link href="/" className="font-serif text-[24px] sm:text-[26px] font-medium tracking-[0.5px] block mb-[18px]">{SITE_NAME}</Link>
            <p className="text-mist/80 text-[15px]">{t('footerBlurb')}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-10 lg:gap-x-[80px]">
            <div>
              <h4 className="text-[13px] font-semibold tracking-[0.05em] mb-[14px] text-silver">{t('footerShop')}</h4>
              <ul className="flex flex-col gap-1">
                <li><Link href="/pre-order" className={linkClass}>{t('navPreorder')}</Link></li>
                <li><Link href="/ready-stock" className={linkClass}>{t('navReadyStock')}</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-[13px] font-semibold tracking-[0.05em] mb-[14px] text-silver">{t('footerAbout')}</h4>
              <ul className="flex flex-col gap-1">
                <li><Link href="/about" className={linkClass}>{t('navStory')}</Link></li>
                <li><External href={whatsappUrl()}>{t('navContact')}</External></li>
              </ul>
            </div>
            <div>
              <h4 className="text-[13px] font-semibold tracking-[0.05em] mb-[14px] text-silver">{t('footerFollow')}</h4>
              <ul className="flex flex-col gap-1">
                <li><External href={SOCIAL_LINKS.instagram}>Instagram</External></li>
                <li><External href={SOCIAL_LINKS.threads}>Threads</External></li>
                <li><External href={whatsappUrl()}>WhatsApp</External></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 text-[13px] text-mist/70 sm:flex-row sm:justify-between sm:gap-6">
          <span>{t('footerCopyright')}</span>
          <span className="flex flex-col gap-1 sm:items-end">
            <span>{t('footerLeadTime')}</span>
            <span>{t('footerDelivery')}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}

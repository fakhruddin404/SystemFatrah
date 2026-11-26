'use client';

import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { aboutContent as c } from '@/content/about';
import { SOCIAL_LINKS, whatsappUrl } from '@/lib/site';

const outlineLink =
  'inline-flex min-h-[48px] items-center justify-center bg-transparent text-midnight py-[13px] px-[26px] text-sm font-medium border border-midnight transition-colors hover:bg-deep hover:text-mist';

export default function AboutContent() {
  const { lang } = useLanguage();

  return (
    <main className="bg-mist min-h-screen">
      {/* Hero */}
      <section className="on-dark bg-midnight text-mist py-16 sm:py-24 lg:py-32">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <p className="text-xs font-semibold tracking-[0.12em] text-silver uppercase mb-5 sm:mb-6">{c.eyebrow[lang]}</p>
          <h1 className="font-serif text-[clamp(32px,5.6vw,76px)] font-medium leading-[1.05] max-w-4xl mb-6 sm:mb-8">
            {c.headline[lang]}
          </h1>
          <p className="text-[16px] sm:text-[17px] text-mist/80 max-w-xl leading-relaxed">{c.intro[lang]}</p>
        </div>
      </section>

      {/* Who we are */}
      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 py-14 sm:py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 items-start">
          <div>
            <p className="text-xs font-semibold tracking-[0.1em] text-deep uppercase mb-5">{c.who.title[lang]}</p>
            <div className="space-y-4">
              {c.who.paragraphs.map((p, i) => (
                <p key={i} className="text-[16px] sm:text-[17px] text-steel leading-relaxed">{p[lang]}</p>
              ))}
            </div>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-px border border-silver bg-silver">
            {c.stats.map((s) => (
              <div key={s.label.en} className="flex flex-col bg-mist p-6 sm:p-8">
                {/* Term first in the DOM for assistive tech; the value is shown above it. */}
                <dt className="order-2 text-sm text-dusk">{s.label[lang]}</dt>
                <dd className="order-1 mb-1 break-words font-serif text-[26px] font-medium leading-tight text-deep sm:text-[28px]">
                  {s.value[lang]}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Process */}
      <section className="border-y border-silver">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-14 sm:py-20 lg:py-28">
          <h2 className="font-serif text-[clamp(26px,3vw,38px)] font-medium mb-10 sm:mb-14 text-center">{c.stepsTitle[lang]}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
            {c.steps.map((step) => (
              <div key={step.number}>
                <span className="block text-[11px] font-bold tracking-[0.1em] text-deep mb-2">{step.number}</span>
                <h3 className="font-serif text-[22px] font-medium leading-snug mb-3">{step.title[lang]}</h3>
                <p className="text-[15px] text-steel leading-relaxed border-l-2 border-midnight pl-4">{step.body[lang]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For every age */}
      <section className="on-dark bg-deep text-mist py-14 sm:py-20 text-center">
        <div className="max-w-[860px] mx-auto px-6 lg:px-10">
          <h2 className="font-serif text-[clamp(24px,3.4vw,40px)] font-medium mb-5">{c.everyAge.title[lang]}</h2>
          <p className="text-[16px] text-mist/80 leading-relaxed">{c.everyAge.body[lang]}</p>
        </div>
      </section>

      {/* Two ways to buy */}
      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 py-14 sm:py-20 lg:py-28">
        <h2 className="font-serif text-[clamp(26px,3vw,38px)] font-medium mb-8 sm:mb-12 text-center">{c.buy.title[lang]}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <div className="border border-silver p-6 sm:p-8">
            <h3 className="font-serif text-2xl font-medium mb-3">{c.buy.ready.title[lang]}</h3>
            <p className="text-[15px] text-steel leading-relaxed mb-6">{c.buy.ready.body[lang]}</p>
            <Link
              href="/ready-stock"
              className="inline-flex min-h-[48px] items-center justify-center bg-deep text-mist py-[13px] px-[26px] text-sm font-medium transition-colors hover:bg-dusk"
            >
              {c.buy.ready.cta[lang]}
            </Link>
          </div>
          <div className="border border-silver p-6 sm:p-8">
            <h3 className="font-serif text-2xl font-medium mb-3">{c.buy.preorder.title[lang]}</h3>
            <p className="text-[15px] text-steel leading-relaxed mb-6">{c.buy.preorder.body[lang]}</p>
            <Link href="/pre-order" className={outlineLink}>{c.buy.preorder.cta[lang]}</Link>
          </div>
        </div>
      </section>

      {/* Find us */}
      <section className="border-t border-silver py-12 sm:py-16 text-center">
        <div className="max-w-[720px] mx-auto px-6 lg:px-10">
          <h2 className="font-serif text-2xl font-medium mb-4">{c.find.title[lang]}</h2>
          <p className="text-steel text-[15px] mb-8">{c.find.body[lang]}</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className={outlineLink}>WhatsApp</a>
            <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" className={outlineLink}>Instagram</a>
            <a href={SOCIAL_LINKS.threads} target="_blank" rel="noopener noreferrer" className={outlineLink}>Threads</a>
          </div>
        </div>
      </section>
    </main>
  );
}

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchReadyStockByCode } from '@/lib/ready-stock';
import { pickLocalized } from '@/lib/localized';
import LocalizedText from '@/components/LocalizedText';
import ReadyStockActions from '@/components/ReadyStockActions';
import ImageGallery from '@/components/ImageGallery';
import StatusBadge from '@/components/StatusBadge';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

interface PageProps {
  params: { code: string };
}

// Bags come and go; render on demand and refresh quickly.
export const revalidate = 60;

export async function generateMetadata({ params }: PageProps) {
  const item = await fetchReadyStockByCode(params.code);
  if (!item) return {};
  return {
    title: `${item.name} (${item.code})`,
    description:
      pickLocalized(item.descriptionEn, item.descriptionMs, 'en') ||
      `${item.name}, a one-of-a-kind Terengganu batik bag.`,
  };
}

export default async function ReadyStockDetailPage({ params }: PageProps) {
  const item = await fetchReadyStockByCode(params.code);
  if (!item) notFound();

  return (
    <>
      <Header />
      <main className="min-h-screen bg-mist">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 pt-8 pb-0">
          <nav className="flex items-center gap-2 text-sm text-steel">
            <Link href="/" className="hover:text-midnight transition-colors">Home</Link>
            <span>›</span>
            <Link href="/ready-stock" className="hover:text-midnight transition-colors">Ready Stock</Link>
            <span>›</span>
            <span className="text-midnight">{item.code}</span>
          </nav>
        </div>

        <section className="max-w-[1280px] mx-auto px-6 lg:px-10 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
            {/* Photos of THIS bag only; key resets the gallery when another bag is opened */}
            <div className="lg:sticky lg:top-[104px] lg:self-start">
              <ImageGallery key={item.id} images={item.imageUrls} alt={item.name} />
            </div>
            <div className="flex flex-col justify-center">
              <div className="mb-4 flex items-center gap-3">
                <StatusBadge variant="ready" />
                <span data-testid="ready-code" className="text-xs font-semibold tracking-[0.12em] text-steel">{item.code}</span>
              </div>
              <h1 className="font-serif text-[clamp(32px,4vw,52px)] font-medium leading-[1.1] mb-4">
                {item.name}
              </h1>
              <div className="text-2xl font-serif text-midnight mb-6">{item.price}</div>

              <LocalizedText
                en={item.descriptionEn}
                ms={item.descriptionMs}
                testId="ready-description"
                className="text-steel leading-relaxed mb-6 text-[15px]"
              />

              <dl className="mb-6 grid grid-cols-[auto,1fr] gap-x-6 gap-y-1.5 text-sm">
                <dt className="font-medium text-midnight">Size / Saiz</dt>
                <dd className="text-steel">{item.sizeLabel ?? 'One size / Satu saiz'}</dd>
                <dt className="font-medium text-midnight">Pattern / Corak</dt>
                <dd className="text-steel">One of a kind / Satu-satunya</dd>
              </dl>

              <div className="h-px bg-midnight/80 mb-8" />

              <ReadyStockActions item={item} />

              <div className="mt-8 p-4 bg-mist border border-silver">
                <p className="text-sm text-steel leading-relaxed">
                  This exact bag is yours once we confirm it on WhatsApp. Delivery fee is confirmed in the chat.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

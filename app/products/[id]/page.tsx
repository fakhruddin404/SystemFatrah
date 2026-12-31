import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchProducts, fetchProductById } from '@/lib/products';
import { priceLabel } from '@/lib/pricing';
import { PREORDER_LEAD_TIME } from '@/lib/site';
import { pickLocalized } from '@/lib/localized';
import LocalizedText from '@/components/LocalizedText';
import ProductPurchasePanel from '@/components/ProductPurchasePanel';
import ImageGallery from '@/components/ImageGallery';
import MediaImage from '@/components/MediaImage';
import StatusBadge from '@/components/StatusBadge';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

interface PageProps {
  params: { id: string };
}

export async function generateStaticParams() {
  const products = await fetchProducts();
  return products.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps) {
  const product = await fetchProductById(params.id);
  if (!product) return {};
  return {
    title: product.name,
    description: pickLocalized(product.descriptionEn, product.descriptionMs, 'en'),
  };
}

export default async function ProductPage({ params }: PageProps) {
  const [product, allProducts] = await Promise.all([
    fetchProductById(params.id),
    fetchProducts(),
  ]);

  if (!product) notFound();

  const related = allProducts.filter((p) => p.id !== product.id).slice(0, 3);
  const detailEntries = product.details ? Object.entries(product.details) : [];

  return (
    <>
      <Header />
      <main className="min-h-screen bg-mist">
        {/* Breadcrumb */}
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 pt-5 pb-0">
          <nav className="flex items-center gap-2 text-sm text-steel">
            <Link href="/" className="-ml-1 px-1 py-3 hover:text-midnight transition-colors">Home</Link>
            <span>›</span>
            <Link href="/pre-order" className="py-3 hover:text-midnight transition-colors">Pre-order</Link>
            <span>›</span>
            <span className="text-midnight">{product.name}</span>
          </nav>
        </div>

        {/* Product Detail */}
        <section className="max-w-[1280px] mx-auto px-6 lg:px-10 pt-5 pb-12 lg:pt-9 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
            {/* Photos: key resets the gallery to the first photo when another item is opened */}
            <div className="lg:sticky lg:top-[104px] lg:self-start">
              <ImageGallery key={product.id} images={product.imageUrls} alt={product.name} />
            </div>
            {/* Info + Actions */}
            <div className="flex flex-col justify-center">
              <div className="mb-4">
                <StatusBadge variant="preorder" />
              </div>
              <h1 className="font-serif text-[clamp(32px,4vw,52px)] font-medium leading-[1.1] mb-4">
                {product.name}
              </h1>

              {/* Client-side actions (price, size, qty, cart, WhatsApp) */}
              <ProductPurchasePanel product={product} />

              <div className="h-px bg-midnight/80 my-8" />

              <LocalizedText
                en={product.descriptionEn}
                ms={product.descriptionMs}
                testId="product-description"
                className="text-steel leading-relaxed mb-6 text-[15px]"
              />

              {detailEntries.length > 0 ? (
                <dl className="mb-6 grid grid-cols-[auto,1fr] gap-x-6 gap-y-1.5 text-sm">
                  {detailEntries.map(([label, value]) => (
                    <div key={label} className="contents">
                      <dt className="font-medium text-midnight">{label}</dt>
                      <dd className="text-steel">{value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}

              <div className="mt-2 p-4 bg-mist border border-silver">
                <p className="text-sm text-steel leading-relaxed">
                  🕐 Made to order — allow <strong>{PREORDER_LEAD_TIME.en}</strong>. Each bag is 100% handmade with care.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="max-w-[1280px] mx-auto px-6 lg:px-10 pb-20">
            <div className="border-t border-silver pt-12 mb-10">
              <h2 className="font-serif text-2xl font-medium">You may also like</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {related.map((p) => (
                <Link key={p.id} href={`/products/${p.id}`} className="group block">
                  <div className="relative aspect-[3/4] overflow-hidden border border-silver bg-mist mb-3">
                    <MediaImage
                      src={p.imageUrl}
                      alt={p.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="33vw"
                    />
                  </div>
                  <h3 className="font-serif text-lg font-medium mb-1">{p.name}</h3>
                  <p className="text-sm text-steel">{priceLabel(p, 'en')}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
      {/* Room for the sticky buy bar, so it never covers the end of the footer on phones. */}
      <div aria-hidden="true" className="h-[70px] bg-midnight lg:hidden" />
    </>
  );
}

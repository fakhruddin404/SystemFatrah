import Link from 'next/link';
import { requireAdmin } from '@/lib/admin/auth';
import { formatMyr } from '@/lib/money';
import MediaImage from '@/components/MediaImage';
import { resolveImageUrls } from '@/lib/images';

export default async function AdminProductsPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from('products')
    .select('id, name, price_myr, image_url, image_urls, is_published, sort_order, product_options(id)')
    .order('sort_order', { ascending: true })
    .order('id', { ascending: true });

  if (error) console.error(`[admin] load products failed: ${error.message}`);
  const rows = data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium mb-1">Pre-order products</h1>
          <p className="text-sm text-steel">Designs customers can order, with optional choices such as size or material.</p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center border border-deep bg-deep px-5 py-2.5 text-sm font-medium text-mist hover:bg-dusk"
        >
          + Add product
        </Link>
      </div>

      {error ? <p role="alert" className="text-sm text-danger">Could not load products. Please refresh.</p> : null}

      {rows.length === 0 ? (
        <div className="border border-silver bg-mist p-10 text-center text-steel">No products yet.</div>
      ) : (
        <ul className="border border-silver bg-mist divide-y divide-silver">
          {rows.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="relative h-20 w-16 flex-none overflow-hidden border border-silver">
                <MediaImage src={resolveImageUrls(p)[0] ?? ''} alt={p.name} fill sizes="64px" className="object-cover" />
              </div>
              <div className="min-w-[160px] flex-1">
                <p className="font-serif text-lg font-medium leading-tight">{p.name}</p>
                <p className="text-xs text-steel">
                  {p.id} · {formatMyr(Number(p.price_myr))} ·{' '}
                  {(p.product_options?.length ?? 0) > 0 ? `${p.product_options?.length} options` : 'No options'} ·{' '}
                  {resolveImageUrls(p).length} {resolveImageUrls(p).length === 1 ? 'photo' : 'photos'}
                </p>
              </div>
              <span
                className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] border ${
                  p.is_published ? 'border-silver text-midnight' : 'border-steel text-steel'
                }`}
              >
                {p.is_published ? 'Published' : 'Hidden'}
              </span>
              <Link
                href={`/admin/products/${p.id}`}
                className="inline-flex items-center border border-midnight px-3 py-1.5 text-xs font-medium hover:bg-deep hover:text-mist"
              >
                Edit
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

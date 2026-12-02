import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin/auth';
import { detailsToText } from '@/lib/admin/schemas';
import { mapRowToProduct, type ProductRowWithOptions } from '@/lib/products';
import ProductForm, { DeleteProductForm } from '@/components/admin/ProductForm';
import { pairImages } from '@/lib/admin/gallery';

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from('products')
    .select('*, product_options(*)')
    .eq('id', params.id)
    .maybeSingle();
  if (!data) notFound();

  const row = data as ProductRowWithOptions;
  const product = mapRowToProduct(row);

  return (
    <div className="space-y-8">
      <h1 className="font-serif text-3xl font-medium">Edit product</h1>
      <ProductForm
        product={{
          id: product.id,
          name: product.name,
          descriptionEn: product.descriptionEn,
          descriptionMs: product.descriptionMs,
          priceMyr: product.priceMyr,
          images: pairImages(product.imageUrls, row.cloudinary_public_ids ?? []),
          bg: product.bg,
          gridClass: product.gridClass,
          aspectClass: product.aspectClass,
          sortOrder: row.sort_order,
          isPublished: row.is_published,
          detailsText: detailsToText(product.details),
          options: product.options.map((o) => ({
            id: o.id,
            label: o.label,
            price: o.priceMyr === null ? '' : String(o.priceMyr),
          })),
        }}
      />
      <DeleteProductForm id={product.id} name={product.name} />
    </div>
  );
}

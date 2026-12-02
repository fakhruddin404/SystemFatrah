'use server';

import { redirect } from 'next/navigation';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/database.types';
import { getAdmin } from '@/lib/admin/auth';
import { type ActionState, NOT_ADMIN_MESSAGE } from '@/lib/admin/action-state';
import { revalidateProducts } from '@/lib/admin/revalidate';
import {
  ProductIdInput,
  ProductInput,
  type OptionInput,
  formDataToObject,
  parseInput,
} from '@/lib/admin/schemas';
import { removedPublicIds } from '@/lib/admin/gallery';
import { destroyCloudinaryAssets } from '@/lib/cloudinary-server';

const SAVE_FAILED = 'Could not save the product. Please try again.';
const UNIQUE_VIOLATION = '23505';

type Supabase = SupabaseClient<Database>;

/** Makes the product's options match `options`: update existing, insert new, delete removed. */
async function syncOptions(
  supabase: Supabase,
  productId: string,
  options: OptionInput[]
): Promise<string | null> {
  const { data: current, error: readError } = await supabase
    .from('product_options')
    .select('id')
    .eq('product_id', productId);
  if (readError) return readError.message;

  const keepIds = new Set(options.flatMap((o) => (o.id ? [o.id] : [])));
  const removeIds = (current ?? []).map((r) => r.id).filter((id) => !keepIds.has(id));

  if (removeIds.length > 0) {
    const { error } = await supabase.from('product_options').delete().in('id', removeIds);
    if (error) return error.message;
  }

  for (const option of options.filter((o) => o.id)) {
    const { error } = await supabase
      .from('product_options')
      .update({
        label: option.label,
        price_override_myr: option.priceOverrideMyr,
        sort_order: option.sortOrder,
      })
      .eq('id', option.id as string)
      .eq('product_id', productId);
    if (error) return error.message;
  }

  const fresh = options.filter((o) => !o.id);
  if (fresh.length > 0) {
    const { error } = await supabase.from('product_options').insert(
      fresh.map((o) => ({
        product_id: productId,
        label: o.label,
        price_override_myr: o.priceOverrideMyr,
        sort_order: o.sortOrder,
      }))
    );
    if (error) return error.message;
  }
  return null;
}

export async function createProduct(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const admin = await getAdmin();
  if (!admin) return { error: NOT_ADMIN_MESSAGE };

  const parsed = parseInput(ProductInput, formDataToObject(formData));
  if (!parsed.ok) return { error: parsed.error, fieldErrors: parsed.fieldErrors };
  const d = parsed.data;

  const { error } = await admin.supabase.from('products').insert({
    id: d.id,
    name: d.name,
    description_en: d.descriptionEn,
    description_ms: d.descriptionMs,
    price_myr: d.priceMyr,
    image_urls: d.imageUrls,
    cloudinary_public_ids: d.cloudinaryPublicIds,
    bg: d.bg,
    grid_class: d.gridClass,
    aspect_class: d.aspectClass,
    sort_order: d.sortOrder,
    is_published: d.isPublished,
    details: d.details,
  });
  if (error) {
    if (error.code === UNIQUE_VIOLATION) {
      return { error: 'That ID is already used.', fieldErrors: { id: 'That ID is already used' } };
    }
    console.error(`[admin] createProduct failed: ${error.message}`);
    return { error: SAVE_FAILED };
  }

  const optionError = await syncOptions(admin.supabase, d.id, d.options);
  if (optionError) {
    console.error(`[admin] createProduct options failed: ${optionError}`);
    // Avoid leaving a half-saved product behind.
    await admin.supabase.from('products').delete().eq('id', d.id);
    return { error: SAVE_FAILED };
  }

  revalidateProducts();
  redirect('/admin/products');
}

export async function updateProduct(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const admin = await getAdmin();
  if (!admin) return { error: NOT_ADMIN_MESSAGE };

  const parsed = parseInput(ProductInput, formDataToObject(formData));
  if (!parsed.ok) return { error: parsed.error, fieldErrors: parsed.fieldErrors };
  const d = parsed.data;

  const { data: existing, error: readError } = await admin.supabase
    .from('products')
    .select('cloudinary_public_ids')
    .eq('id', d.id)
    .maybeSingle();
  if (readError || !existing) {
    if (readError) console.error(`[admin] updateProduct read failed: ${readError.message}`);
    return { error: 'That product no longer exists.' };
  }

  const { error } = await admin.supabase
    .from('products')
    .update({
      name: d.name,
      description_en: d.descriptionEn,
      description_ms: d.descriptionMs,
      price_myr: d.priceMyr,
      image_urls: d.imageUrls,
      cloudinary_public_ids: d.cloudinaryPublicIds,
      bg: d.bg,
      grid_class: d.gridClass,
      aspect_class: d.aspectClass,
      sort_order: d.sortOrder,
      is_published: d.isPublished,
      details: d.details,
    })
    .eq('id', d.id);
  if (error) {
    console.error(`[admin] updateProduct failed: ${error.message}`);
    return { error: SAVE_FAILED };
  }

  // Photos removed in this edit: delete their uploaded files (never the ones still in use).
  // Done as soon as the product row is saved, so a later options error cannot leave orphans behind.
  await destroyCloudinaryAssets(removedPublicIds(existing.cloudinary_public_ids ?? [], d.cloudinaryPublicIds));

  const optionError = await syncOptions(admin.supabase, d.id, d.options);
  if (optionError) {
    console.error(`[admin] updateProduct options failed: ${optionError}`);
    const duplicate = optionError.includes('product_options_product_id_label_key');
    revalidateProducts();
    return {
      error: duplicate
        ? 'Product saved, but two options share a label. Please use different labels.'
        : 'Product saved, but its options could not be updated. Please try again.',
    };
  }

  revalidateProducts();
  redirect('/admin/products');
}

export async function deleteProduct(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const admin = await getAdmin();
  if (!admin) return { error: NOT_ADMIN_MESSAGE };

  const parsed = parseInput(ProductIdInput, formDataToObject(formData));
  if (!parsed.ok) return { error: 'Invalid request.' };
  const { id } = parsed.data;

  const { data: existing } = await admin.supabase
    .from('products')
    .select('cloudinary_public_ids')
    .eq('id', id)
    .maybeSingle();

  // Options are removed by the ON DELETE CASCADE foreign key.
  const { error } = await admin.supabase.from('products').delete().eq('id', id);
  if (error) {
    console.error(`[admin] deleteProduct failed: ${error.message}`);
    return { error: 'Could not delete the product. Please try again.' };
  }

  await destroyCloudinaryAssets(existing?.cloudinary_public_ids ?? []);

  revalidateProducts();
  redirect('/admin/products');
}

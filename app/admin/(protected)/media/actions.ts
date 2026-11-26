'use server';

import { z } from 'zod';
import { getAdmin } from '@/lib/admin/auth';
import {
  createUploadSignature,
  destroyCloudinaryAsset,
  type UploadSignature,
} from '@/lib/cloudinary-server';

export type SignatureResult =
  | { ok: true; signature: UploadSignature }
  | { ok: false; error: string };

/**
 * Signs a direct browser-to-Cloudinary upload. Admin only. The API secret stays on the
 * server; the browser receives just the signature, timestamp and folder.
 */
export async function getUploadSignature(): Promise<SignatureResult> {
  const admin = await getAdmin();
  if (!admin) return { ok: false, error: 'You do not have permission to upload images.' };

  const signature = createUploadSignature();
  if (!signature) {
    return { ok: false, error: 'Image upload is not configured. Paste an image link instead.' };
  }
  return { ok: true, signature };
}

const PublicIdSchema = z.string().trim().min(1).max(300);

/**
 * Deletes a file that was uploaded in the current editing session and then removed again before
 * saving, so abandoned uploads do not pile up in Cloudinary. Refuses anything a saved product or
 * bag still references. Never throws.
 */
export async function discardUpload(publicId: string): Promise<{ ok: boolean }> {
  const admin = await getAdmin();
  if (!admin) return { ok: false };

  const parsed = PublicIdSchema.safeParse(publicId);
  if (!parsed.success) return { ok: false };
  const id = parsed.data;

  const [products, bags] = await Promise.all([
    admin.supabase.from('products').select('id').contains('cloudinary_public_ids', [id]).limit(1),
    admin.supabase.from('ready_stock_items').select('id').contains('cloudinary_public_ids', [id]).limit(1),
  ]);
  if (products.error || bags.error) return { ok: false };
  if ((products.data?.length ?? 0) > 0 || (bags.data?.length ?? 0) > 0) return { ok: false };

  return { ok: await destroyCloudinaryAsset(id) };
}

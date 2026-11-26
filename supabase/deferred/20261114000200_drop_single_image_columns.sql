-- DEFERRED migration. Intentionally NOT in supabase/migrations so `supabase db push` cannot
-- apply it together with the additive multiple-images migration.
--
-- Run order (see docs/deployment.md, "Rollout checklist"):
--   1. Apply 20261114000100_multiple_images.sql to the target project.
--   2. Deploy the new application code (it reads image_urls / cloudinary_public_ids only).
--   3. Verify the site and the admin, then move this file into supabase/migrations and push.
--
-- Back up first (Supabase dashboard > Database > Backups, or `supabase db dump`).
-- After applying, remove `image_url` and `cloudinary_public_id` from lib/supabase/database.types.ts
-- (regenerate the types) and the image_url fallback in lib/images.ts.

drop trigger if exists products_sync_primary_image on public.products;
drop trigger if exists ready_stock_items_sync_primary_image on public.ready_stock_items;
drop function if exists public.sync_primary_image();

alter table public.products
  drop column if exists image_url,
  drop column if exists cloudinary_public_id;

alter table public.ready_stock_items
  drop column if exists image_url,
  drop column if exists cloudinary_public_id;

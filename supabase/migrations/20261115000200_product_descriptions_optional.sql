-- Migration: product descriptions become optional per language.
--
-- products.description_en and products.description_ms were both NOT NULL. A product may now
-- have just one of them (the storefront falls back to the other language), but never neither.
--
-- Backward compatible: the previous code always writes both columns, which still satisfies
-- the new check. Existing rows are unchanged, so no data needs moving. There is no legacy
-- single `description` column.
--
-- Apply to fatrah-staging first, verify, then fatrah-prod.

alter table public.products
  alter column description_en drop not null,
  alter column description_ms drop not null;

alter table public.products
  add constraint products_description_present check (
    length(btrim(coalesce(description_en, ''))) > 0
    or length(btrim(coalesce(description_ms, ''))) > 0
  );

notify pgrst, 'reload schema';

-- Rollback (only while every product still has both descriptions):
--   alter table public.products drop constraint products_description_present;
--   alter table public.products
--     alter column description_en set not null,
--     alter column description_ms set not null;

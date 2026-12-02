-- Migration: product sizes become product options.
--
-- A pre-order product can vary by anything (S / M / L, or Kain Batik / Kain Pelikat), so the
-- child table `product_sizes` is renamed to `product_options`. Columns are unchanged
-- (label, sort_order, price_override_myr, is_active), so existing S/M/L rows keep their
-- labels and become options.
--
-- NOT backward compatible: the previously deployed code reads `product_sizes`. Apply this
-- right before the matching deploy (staging first, verify, then production). Until the new
-- code is live, the old deployment cannot read options, so its product lists may be empty
-- for a minute or two.
--
-- Renaming a table keeps its data, row-level security, foreign keys, indexes and policies;
-- the objects below are renamed only so their names stay accurate. Policy bodies refer to the
-- table by object id, so they keep working.

alter table public.product_sizes rename to product_options;

alter index public.product_sizes_product_id_idx rename to product_options_product_id_idx;

alter trigger product_sizes_set_updated_at on public.product_options
  rename to product_options_set_updated_at;

alter policy "public_read_active_sizes" on public.product_options
  rename to "public_read_active_options";

alter policy "admin_all_product_sizes" on public.product_options
  rename to "admin_all_product_options";

-- Primary key, unique, foreign key and check constraints (also renames their indexes).
do $$
declare
  c record;
begin
  for c in
    select conname
    from pg_constraint
    where conrelid = 'public.product_options'::regclass
      and conname like 'product\_sizes\_%'
  loop
    execute format(
      'alter table public.product_options rename constraint %I to %I',
      c.conname,
      replace(c.conname, 'product_sizes_', 'product_options_')
    );
  end loop;
end
$$;

notify pgrst, 'reload schema';

-- Rollback (undo this migration, then redeploy the previous code):
--   alter table public.product_options rename to product_sizes;
--   alter index public.product_options_product_id_idx rename to product_sizes_product_id_idx;
--   alter trigger product_options_set_updated_at on public.product_sizes
--     rename to product_sizes_set_updated_at;
--   alter policy "public_read_active_options" on public.product_sizes rename to "public_read_active_sizes";
--   alter policy "admin_all_product_options" on public.product_sizes rename to "admin_all_product_sizes";
--   (constraint names are cosmetic and can stay as renamed)
--   notify pgrst, 'reload schema';

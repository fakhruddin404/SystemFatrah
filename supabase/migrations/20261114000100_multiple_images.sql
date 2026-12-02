-- Migration: multiple images per pre-order product and per ready-stock bag.
--
-- Each item gets an ordered list of photos; the FIRST photo is the cover. `cloudinary_public_ids`
-- lists the subset that was uploaded through the admin (so removed uploads can be deleted from
-- Cloudinary); pasted external links never appear there.
--
-- Additive and rollout-safe: the old single `image_url` column stays and is kept equal to the
-- first photo by a trigger, so a deployment running the previous code keeps working. The old
-- columns are dropped later by supabase/deferred/20261114000200_drop_single_image_columns.sql,
-- AFTER the new code is live.
--
-- Apply to fatrah-staging first, verify, then fatrah-prod.

-- True when every element is an https URL. Immutable so it can be used in CHECK constraints.
create or replace function public.all_https(urls text[])
returns boolean
language sql
immutable
parallel safe
set search_path = ''
as $$
  select coalesce(bool_and(u ~ '^https://'), true) from unnest(urls) as u;
$$;

-- Keeps image_url (legacy single column) and image_urls (new list) consistent:
--   * old code inserting only image_url        -> image_urls becomes [image_url]
--   * old code changing only image_url         -> the cover (first element) is replaced
--   * new code writing image_urls              -> image_url mirrors the first element
create or replace function public.sync_primary_image()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE'
     and new.image_url is distinct from old.image_url
     and new.image_urls is not distinct from old.image_urls
     and new.image_url is not null then
    new.image_urls := array[new.image_url] || coalesce(new.image_urls[2:], '{}'::text[]);
  end if;

  if new.image_urls is null or cardinality(new.image_urls) = 0 then
    if new.image_url is not null then
      new.image_urls := array[new.image_url];
    end if;
  end if;

  new.image_url := new.image_urls[1];
  return new;
end;
$$;

-- products ------------------------------------------------------------------
alter table public.products
  add column if not exists image_urls text[] not null default '{}',
  add column if not exists cloudinary_public_ids text[] not null default '{}';

update public.products
set image_urls = array[image_url]
where cardinality(image_urls) = 0 and image_url is not null;

update public.products
set cloudinary_public_ids = array[cloudinary_public_id]
where cardinality(cloudinary_public_ids) = 0 and cloudinary_public_id is not null;

alter table public.products
  add constraint products_image_urls_valid
  check (cardinality(image_urls) between 1 and 10 and public.all_https(image_urls));

create trigger products_sync_primary_image
  before insert or update on public.products
  for each row execute function public.sync_primary_image();

-- ready_stock_items ---------------------------------------------------------
alter table public.ready_stock_items
  add column if not exists image_urls text[] not null default '{}',
  add column if not exists cloudinary_public_ids text[] not null default '{}';

update public.ready_stock_items
set image_urls = array[image_url]
where cardinality(image_urls) = 0 and image_url is not null;

update public.ready_stock_items
set cloudinary_public_ids = array[cloudinary_public_id]
where cardinality(cloudinary_public_ids) = 0 and cloudinary_public_id is not null;

alter table public.ready_stock_items
  add constraint ready_stock_items_image_urls_valid
  check (cardinality(image_urls) between 1 and 10 and public.all_https(image_urls));

create trigger ready_stock_items_sync_primary_image
  before insert or update on public.ready_stock_items
  for each row execute function public.sync_primary_image();

# CI/CD & Deployment

## Environments

| | Supabase project | Vercel environment | Cloudinary folder |
| --- | --- | --- | --- |
| Production | `fatrah-prod` | Production | `fat-rahz/production` |
| Staging / previews / tests | `fatrah-staging` | Preview and Development | `fat-rahz/preview`, `fat-rahz/development` |

Both Supabase projects use the same generic variable names; only the values differ per Vercel environment. Staging and production share one Cloudinary account and are kept apart by upload folder.

## Pipeline overview

| Workflow | File | Trigger | Jobs |
| --- | --- | --- | --- |
| `CI` | `.github/workflows/ci.yml` | pull requests and push to `main` | `lint`, `typecheck`, `unit`, `integration` |
| `E2E Preview` | `.github/workflows/e2e-preview.yml` | Vercel `deployment_status` (successful Preview deployments) | `e2e` |

`E2E Preview` runs Playwright against the Vercel preview URL (`PLAYWRIGHT_BASE_URL`), which is backed by `fatrah-staging`.

## Branch protection on `main`

In GitHub: Settings → Branches → add a rule for `main`:

- Require a pull request before merging.
- Require status checks to pass: `lint`, `typecheck`, `unit`, `integration`.
- Require branches to be up to date before merging.
- Block force pushes.

## GitHub repository secrets

| Secret | Purpose |
| --- | --- |
| `TEST_SUPABASE_URL` | URL of **`fatrah-staging`** (used by `integration`) |
| `TEST_SUPABASE_ANON_KEY` | Anon key of `fatrah-staging` |
| `VERCEL_AUTOMATION_BYPASS_SECRET` | Optional. Only if Vercel Deployment Protection is on, so `E2E Preview` can reach the preview URL |

Never add `SUPABASE_SERVICE_ROLE_KEY` or `CLOUDINARY_URL` as a GitHub secret. The integration job sets `SUPABASE_TARGET=staging`; the tests refuse to run otherwise.

The admin-RLS integration test (`admin-rls.integration.test.ts`) needs the service-role key to create throwaway users, so it skips itself in CI. Run it locally against staging with `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`.

## Vercel environment variables

| Variable | Production | Preview | Development |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `fatrah-prod` URL | `fatrah-staging` URL | `fatrah-staging` URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `fatrah-prod` anon key | `fatrah-staging` anon key | `fatrah-staging` anon key |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | cloud name | cloud name | cloud name |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | digits only, e.g. `60132577325` | same | same |
| `CLOUDINARY_URL` (**secret**, not `NEXT_PUBLIC_`) | set | set | set (or use `.env.local`) |
| `CLOUDINARY_UPLOAD_FOLDER` | optional | optional | optional |

`NEXT_PUBLIC_*` values are compiled into the browser bundle and must be treated as public. `CLOUDINARY_URL` contains the Cloudinary API secret: it is read only by server code (`lib/cloudinary-server.ts` imports `server-only`) and must never be given a `NEXT_PUBLIC_` prefix.

## Credentials rules

- The deployed app uses the **anon key plus the signed-in admin's session**. Row-level security allows public reads of published products and **available** ready-stock bags, and allows writes only to users on the `admin_users` list.
- `SUPABASE_SERVICE_ROLE_KEY` must never be set in any Vercel environment or GitHub secret. It lives only in a developer's local `.env.local` and is used by `npm run seed` and the admin-RLS integration test.
- Local scripts read `SUPABASE_TARGET` (`staging` or `production`) and refuse to run without it. Seeding production also needs `--confirm-production`, and sample ready-stock bags and product options are never seeded to production.

## Rollout checklist

Do staging first, verify, then repeat for production.

**1. Database (additive migrations)**

- [ ] Back up the project (Dashboard → Database → Backups).
- [ ] Apply, in order, the files in `supabase/migrations/`:
  `20261109000100_products_pricing_sizes.sql`, `20261109000200_ready_stock_items.sql`, `20261109000300_admin_users.sql`, `20261114000100_multiple_images.sql`, `20261115000100_rename_product_sizes_to_options.sql`, `20261115000200_product_descriptions_optional.sql`.
  - `20261114000100` adds `image_urls` and `cloudinary_public_ids` to `products` and `ready_stock_items` (photo list, first photo is the cover), backfills them from the old single image, and keeps the old `image_url` equal to the first photo with a trigger. **Apply it to staging, verify, then to production, before merging to `main`.**
  - `20261115000200` lets a product have a description in only one language (`description_en` and `description_ms` become nullable, with a check that at least one is filled in). It changes no data and the previous code keeps working with it.
  - `20261115000100` renames the child table `product_sizes` to `product_options` (same columns and rows, so existing S/M/L rows keep their labels and become options). **It is not backward compatible**: the previous deployment reads `product_sizes`, so until the new code is live its product lists can come up empty. Apply it **right before the matching deploy** (staging: just before the preview of the new commit; production: just before merging to `main`), then check the site as soon as the deploy finishes. The reverse renames are in the comment at the bottom of the file.
- [ ] Run `notify pgrst, 'reload schema';` in the SQL editor.
- [ ] Spot-check: `select id, price, price_myr from products;` (every `price_myr` is filled in).
- [ ] Spot-check photos: `select id, image_url, image_urls from ready_stock_items;` (`image_urls` has at least one entry and its first entry equals `image_url`).
- [ ] Spot-check options: `select product_id, label, price_override_myr from product_options order by product_id, sort_order;` (your old sizes are all there).
- [ ] Spot-check descriptions: `select id, description_en is null as no_en, description_ms is null as no_ms from products;` (no row is missing both).
- [ ] Regenerate types if the schema changed: `supabase gen types typescript --linked > lib/supabase/database.types.ts`.

**2. Admin access (in each project)**

- [ ] Authentication → Providers → Email: **disable** "Allow new users to sign up".
- [ ] Create the admin user and insert their id into `public.admin_users` (see README).

**3. Configuration**

- [ ] Vercel environment variables set per the table above (Production → prod values, Preview/Development → staging values).
- [ ] `CLOUDINARY_URL` set as a non-public variable in Production and Preview.
- [ ] GitHub `TEST_SUPABASE_*` secrets point at `fatrah-staging`.

**4. Deploy and verify**

- [ ] Deploy the new code (merge to `main` for production; open a PR for a preview).
- [ ] Check the homepage, `/pre-order`, `/ready-stock`, `/about`, a product page, and `/craft` redirecting to `/about`.
- [ ] Sign in at `/admin/login`, add a ready-stock bag, see it on `/ready-stock`, mark it sold, confirm it disappears, delete it.
- [ ] Open a bag in the admin, add two or three photos (paste links, or upload files), reorder them with the arrows, make a different photo the cover, save, and confirm the public card shows the new cover with a photo-count badge and the detail page shows every photo.
- [ ] Open a pre-order product in the admin. Add two options (for example `Kain Batik` and `Kain Pelikat`, one with its own price), save, and on the product page confirm the selector is labelled **Option** (**Pilihan** in BM), the add button stays disabled until one is chosen, and the WhatsApp message says `(Option: Kain Pelikat)` / `(Pilihan: Kain Pelikat)`.
- [ ] Save a product with only the Bahasa Melayu description. Confirm its page and card show that text in both languages, and that a product with both descriptions switches with the EN / BM toggle.
- [ ] Upload an image from the admin and confirm it appears under the right Cloudinary folder (`fat-rahz/production` on prod). Remove an uploaded photo, save, and confirm the file is gone from Cloudinary.

**5. Final cleanup migration (only after step 4 passes on that project)**

- [ ] Move `supabase/deferred/20261109000400_drop_products_price.sql` into `supabase/migrations/` and apply it. It drops the legacy `products.price` text column; the new code reads only `price_myr`. Applying it *before* the new code is live would break the old deployment, which is why it is kept out of `migrations/`.
- [ ] Remove the now-unused `price` field from `lib/supabase/database.types.ts` (regenerate types).

**6. Final cleanup migration for photos (only after step 4 passes on that project)**

- [ ] Move `supabase/deferred/20261114000200_drop_single_image_columns.sql` into `supabase/migrations/` and apply it. It drops the trigger and the legacy `image_url` and `cloudinary_public_id` columns. Applying it *before* the new code is live would break the old deployment, which is why it is kept out of `migrations/`.
- [ ] Afterwards regenerate `lib/supabase/database.types.ts` and remove the `image_url` fallback in `lib/images.ts` (it only exists so the code works if it is deployed before the migration).

## Admin photo limits

- Up to **10 photos** per product or bag; the first is the cover (cards, the Showcase, the cart and the WhatsApp message use it).
- Uploads accept **JPG, PNG or WebP up to 8 MB** each. Pasted links must be direct `https://` image links.
- The same link cannot be added twice to one item. When two photos come from the same Cloudinary file, vary a transformation segment (for example `/w_1200/` and `/w_800/`) so the links differ.
- Uploaded files are deleted from Cloudinary when they are removed from an item and the item is saved, or when the item is deleted. Pasted links are never deleted.

## Admin options and descriptions

- **Options** are the choices a customer makes on a pre-order product: sizes (S, M, L), materials (Kain Batik, Kain Pelikat) or any other tag, up to 20 per product with different labels. Each option may have its own price; leave it empty to use the product price. A product with no options has nothing to choose. Ready-stock bags are one-of-a-kind, so they keep a single optional **Size** field instead.
- **Descriptions** are entered per language: **Description (Bahasa Melayu)** and **Description (English)**. A product needs at least one; a bag may have none. The site shows the description for the language the visitor selected and falls back to the other language when one is blank.

## Theme

The storefront uses a fixed six-colour palette (Midnight, Deep Slate, Muted Slate, Steel Grey, Cool Silver, Light Mist). It is defined in `app/globals.css` and read by `tailwind.config.ts`, so it needs **no environment variable** and no deployment setting. The admin area additionally uses one red for Delete buttons and error messages.

## Production deploy

Merging to `main` (after the required checks pass) triggers the Vercel Production deployment automatically. Pull requests get Preview deployments, which then trigger `E2E Preview`.

## Node version

Node 22+ is required (`@supabase/*` packages declare `engines: node >=22`). The version is set by `.nvmrc` (used by GitHub Actions via `node-version-file`) and `engines` in `package.json` (read by Vercel). In Vercel, confirm Project Settings → Build and Deployment → Node.js Version is 22.x.

## Troubleshooting

- `Node.js detected but native WebSocket not found`: the code is running on Node < 22. Check `.nvmrc`, the workflow `setup-node` step, and the Vercel Node.js Version setting.
- `new row violates row-level security policy` during `npm run seed`: the wrong key is in use. `.env.local` has the anon key where the `service_role` key is needed for `SUPABASE_SERVICE_ROLE_KEY`.
- `Could not find the table ... in the schema cache` or `column ... does not exist`: a migration has not been applied, or PostgREST has not reloaded. Apply the files in `supabase/migrations/`, then run `notify pgrst, 'reload schema';`. Until then the public pages fail soft and render empty. Seeing this for `product_options` means `20261115000100` is missing; for `product_sizes` it means the database is ahead of the deployed code (deploy the new code, or apply the reverse renames in that file).
- `SUPABASE_TARGET is not set`: add `SUPABASE_TARGET=staging` (or `production`) to `.env.local`.
- Admin shows "This account does not have admin access": the user exists but is not in `public.admin_users` in *this* project. Insert their id.
- Admin image upload says it is not configured: `CLOUDINARY_URL` is missing or malformed (expected `cloudinary://<api_key>:<api_secret>@<cloud_name>`). Pasting an image link still works.
- A pasted image from another host looks unoptimized: expected. Only `res.cloudinary.com/<your cloud>/…` images are optimized; other https links are shown as-is.

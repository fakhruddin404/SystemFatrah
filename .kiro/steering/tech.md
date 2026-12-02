# Tech Stack

## Core

- **Next.js 14** (App Router) with React 18
- **TypeScript 5** in `strict` mode
- **Tailwind CSS 3** for all styling (no CSS modules; the palette lives in `app/globals.css`)
- **Supabase** (PostgreSQL + Auth) for data and admin sign-in; **Cloudinary** for images
- **Zod 4** for validating admin input and seed data
- **Vitest** (unit, integration), **Playwright** (e2e), **fast-check** (property tests)

## Conventions

- Path alias `@/*` maps to the project root (e.g. `@/components/Header`, `@/lib/products`).
- **Server Components by default.** Only add `'use client'` when a file uses hooks, state, context, or browser APIs.
- Public data comes from `lib/products.ts` (pre-order) and `lib/ready-stock.ts`, which use the **anon** Supabase client (`lib/supabase/anon.ts`) with Next.js cache tags and fail soft (return `[]` / `undefined` and log, never throw). Ready-stock reads revalidate every 60 s; admin actions also call `revalidateTag`.
- **Photos:** `image_urls text[]` (1 to 10 https links, first = cover) and `cloudinary_public_ids text[]` (the uploaded subset) are the source of truth on both `products` and `ready_stock_items`. The legacy `image_url` column is a mirror of `image_urls[0]` kept by a database trigger until `supabase/deferred/…drop_single_image_columns.sql` is applied. Read photos only through `resolveImageUrls` in `lib/images.ts`; mappers expose `imageUrls` (all) and `imageUrl` (the cover).
- **Options:** a pre-order product's choices (sizes, materials, any tag) live in the child table `product_options` (`label`, `sort_order`, optional `price_override_myr`, `is_active`), read as `Product.options` via `select('*, product_options(*)')` and synced by `syncOptions` in the admin Server Action. A cart line stores `optionId` / `optionLabel`; label text for the cart and WhatsApp message comes from `variantText` in `lib/cart-lines.ts` ("Option: X" / "Pilihan: X", and "Size: X" / "Saiz: X" for ready-stock bags, which keep `size_label`).
- **Descriptions:** `description_en` and `description_ms` are both nullable (a check requires at least one on products); mappers expose them as strings (`''` = not provided). Never print both: use `pickLocalized` (`lib/localized.ts`) or the `LocalizedText` component so the text follows the language toggle and falls back to the other language.- **No service-role key in the deployed runtime.** Admin writes use the signed-in user's JWT (`lib/supabase/server.ts`, `@supabase/ssr`) and are enforced by RLS via the `admin_users` allowlist and `is_admin()`. Server Actions re-check `getAdmin()` and validate input with Zod (`lib/admin/schemas.ts`).
- Global state uses React Context providers (`LanguageContext`, `CartContext`), each exposing a typed hook (`useLanguage`, `useCart`) that throws if used outside its provider.
- Cart and message logic is pure and unit tested: `lib/cart-lines.ts`, `lib/whatsapp.ts` (each item's cover link goes on the line below it), `lib/money.ts`, `lib/pricing.ts`.
- Images: use `components/MediaImage.tsx` (not `next/image` directly). Only `res.cloudinary.com/<NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME>/…` is optimized (`next.config.mjs`, `lib/media.ts`); other https URLs render `unoptimized`.
- Galleries: `components/ImageGallery.tsx` (large preview, thumbnails, arrows, keyboard, swipe). Always render it with `key={itemId}` so it resets between items. In the admin, `components/admin/MediaGalleryInput.tsx` manages photos using the pure helpers in `lib/admin/gallery.ts`.
- `CLOUDINARY_URL` holds an API secret: read it only in `lib/cloudinary-server.ts` (imports `server-only`). Uploads go browser → Cloudinary using a server-issued signature (`lib/cloudinary-signing.ts` is the pure, tested part). Removed uploads are deleted on save (`removedPublicIds`).
- Brand name and contact links come from `lib/site.ts` (`SITE_NAME`, `whatsappUrl()`, `SOCIAL_LINKS`). Never hardcode them. WhatsApp is the only ordering and contact channel.
- Fonts via `next/font/google` (Fraunces `--font-serif`, Work Sans `--font-sans`) in `app/layout.tsx`.

## Design tokens (strict six-colour palette)

Defined once as CSS variables in `app/globals.css` (RGB channels), read by `tailwind.config.ts`, mirrored in `lib/palette.ts`:

| Token | Hex | Role |
| --- | --- | --- |
| `midnight` | `#06141B` | Primary text, footer, dark bands |
| `deep` | `#11212D` | Primary buttons (incl. WhatsApp), active states, solid Ready Stock badge |
| `dusk` | `#253745` | Button hover, secondary dark accents, small captions |
| `steel` | `#4A5C6A` | Secondary text, muted icons (about 4.45:1 on mist, so keep body text 15px+) |
| `silver` | `#9BA8AB` | Borders, dividers, Pre-Order outline badge (never for text on mist) |
| `mist` | `#CCD0CF` | Page background and card surfaces |

- The public storefront may use **only** these six (opacity variants such as `bg-midnight/5` are fine). No `white`, `gray-*`, `red-*`, arbitrary `[#hex]`, or the retired tokens (`sand`, `warm-white`, `ink`, `maroon`, `gold`, `ready`). `tests/unit/palette.test.ts` enforces this.
- `danger` (`#8F1D1D`) exists **only for `/admin`**: Delete actions and error alerts. Public errors use bold `midnight` text with `WarningIcon`.
- Cards use `border-silver`; controls and outlined buttons use `border-midnight` or `border-steel` so their edges stay visible. Dark bands add the `on-dark` class so focus rings are light.
- Tailwind scans `lib/` and `content/` too, because layout classes stored in the database or admin options (for example `lg:col-span-3`) must be generated.
- The language-toggle e2e test parses `context/LanguageContext.tsx` by regex: keep every dictionary entry a plain `{ en: '…', ms: '…' }` literal.

## Environment

See `.env.example` and `docs/deployment.md`. Two Supabase projects: `fatrah-staging` (previews, tests, sample data) and `fatrah-prod`. `SUPABASE_TARGET` (`staging` | `production`) must be set locally for `npm run seed` and `npm run test:integration`, which refuse to run without it.

- Public: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_WHATSAPP_NUMBER`
- Server-only: `CLOUDINARY_URL`, `CLOUDINARY_UPLOAD_FOLDER` (optional)
- Local only, never in Vercel or GitHub: `SUPABASE_SERVICE_ROLE_KEY`

## Common Commands

```bash
npm install                # install dependencies
npm run dev                # dev server at http://localhost:3000 (run manually)
npm run build              # production build
npm run lint               # next lint
npm run typecheck          # tsc --noEmit
npm run test:unit          # Vitest, offline
npm run test:integration   # Vitest against fatrah-staging (needs SUPABASE_TARGET=staging)
npm run test:e2e           # Playwright (PLAYWRIGHT_BASE_URL selects the target)
npm run seed               # seed products (+ options and sample bags on staging)
```

Database changes are SQL files in `supabase/migrations/` (apply to staging first, then prod). Migrations that would break the previous deployment live in `supabase/deferred/` until rollout is verified.

## Responsive rules

Pages must fit from 320px to 1440px with no horizontal scrolling (`tests/e2e/responsive.spec.ts` enforces it). Use `min-w-0`, `break-words` and `flex-wrap` on text rows inside grid cards, keep touch targets at least 44px (thumbnails at least 56px), and keep the mobile navigation as the slide-in drawer in `components/Header.tsx` (focus moves in on open, Esc and backdrop close it).

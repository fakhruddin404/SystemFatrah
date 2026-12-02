# Project Structure

```
app/                         # Next.js App Router routes
├── layout.tsx               # root layout: fonts, metadata template, viewport theme colour, LanguageProvider + CartProvider, CartDrawer
├── globals.css              # the six-colour palette (CSS variables) and base styles
├── page.tsx                 # homepage: hero, showcase, "Ready now" strip, pre-order preview, banner
├── pre-order/page.tsx       # all pre-order designs
├── products/[id]/page.tsx   # pre-order detail (photo gallery, options, quantity, lead-time note)
├── ready-stock/page.tsx     # grid of available one-of-a-kind bags
├── ready-stock/[code]/      # bag detail with its own gallery (page.tsx) + friendly not-found.tsx
├── about/page.tsx           # Our Story (/craft redirects here via next.config.mjs)
├── actions/                 # public Server Actions (verify-ready-stock.ts)
└── admin/                   # protected admin (never indexed)
    ├── login/               # sign-in page + actions
    └── (protected)/         # layout calls requireAdmin(); dashboard, ready-stock/, products/, media/
components/                  # UI components (default export, PascalCase file name)
├── admin/                   # admin-only: ReadyStockForm, ProductForm, MediaGalleryInput (photo manager), StockManager, OptionsEditor
├── ProductCard / PreorderCard / ReadyStockCard / StatusBadge / MediaImage / ImageGallery
├── ProductPurchasePanel / ReadyStockActions / OptionSelector / QuantityStepper / WarningIcon / LocalizedText
└── Header (with mobile drawer) / Hero / Showcase / Collection / ReadyNow / Banner / Footer / CartDrawer / AboutContent
content/about.ts             # typed EN/MS copy for the Our Story page
context/                     # LanguageContext (EN/BM dictionary) and CartContext
hooks/                       # useScrollReveal, useWhatsAppCheckout
lib/                         # framework-agnostic code
├── site.ts / palette.ts     # brand name, WhatsApp number, social links, lead time / the six colours (for tests and theme colour)
├── products.ts / ready-stock.ts   # data access (anon client, cached, fail-soft) + row mappers
├── images.ts                # MAX_IMAGES and resolveImageUrls (image_urls, with the legacy image_url fallback)
├── localized.ts             # pickLocalized(en, ms, lang): active language, else the other if blank
├── cart-lines.ts / whatsapp.ts / money.ts / pricing.ts   # pure, unit-tested logic
├── media.ts / cloudinary-signing.ts / cloudinary-server.ts
├── admin/                   # auth.ts, schemas.ts (Zod), gallery.ts (photo helpers), revalidate.ts, action-state.ts
└── supabase/                # anon.ts, server.ts (user session), database.types.ts
middleware.ts                # guards /admin/* and refreshes the session
supabase/migrations/         # additive SQL migrations; supabase/deferred/ holds post-rollout ones
scripts/                     # seed script, CSV seed data, target guard (local tooling only)
tests/{unit,integration,e2e}/
docs/deployment.md           # environments, secrets, rollout checklist, admin photo limits
```

## Where things go

- **Routes / pages** → `app/`. Keep public pages as async Server Components that fetch data and pass it down as props.
- **UI components** → `components/`; admin-only ones in `components/admin/`.
- **Business logic** (pricing, cart, message building, validation, photo ordering) → pure functions in `lib/` with unit tests; keep components thin.
- **Copy** → short UI strings in the `LanguageContext` dictionary; long-form pages in `content/`; product text in the database (`description_en` / `description_ms`, either may be blank; read them through `pickLocalized` or `LocalizedText`).
- **Colours** → only the six palette tokens (see `tech.md`); the admin-only `danger` stays inside `app/admin` and `components/admin`.
- **Admin writes** → Server Actions next to their pages (`actions.ts`): `getAdmin()` first, Zod validation, then the Supabase call, then `revalidateReadyStock()` / `revalidateProducts()`.

## Data flow

Public pages call `lib/products.ts` / `lib/ready-stock.ts`, which map rows to items with `imageUrls` (all photos, first = cover) and `imageUrl` (the cover). Pages pass data to components as props; detail pages render `ImageGallery` keyed by the item id. Client components read interactive state via `useCart` / `useLanguage`. Checkout builds the message in `lib/whatsapp.ts` (cover link under each item); before opening WhatsApp, `useWhatsAppCheckout` calls `verifyReadyStock` so a bag that just sold is dropped. Admin changes go through Server Actions under the user's session, are enforced by RLS, delete removed Cloudinary uploads, and invalidate the cache tags the public pages use.

# Fat_Rahz Batik

Bilingual (EN / BM) store for bags and creative crafts made from batik and kain pelikat. 100% handmade since 2014, based in Terengganu & Damansara, PJ. Built with Next.js 14 (App Router), Supabase (data and admin sign-in) and Cloudinary (images). Orders go through WhatsApp, which is the only ordering and contact channel. There is no payment gateway and no delivery fee on the site (it is confirmed in the chat).

Two ways to buy:

- **Pre-order** (`/pre-order`): designs sewn to order, with optional choices such as size or material. Allow 2–4 weeks.
- **Ready Stock** (`/ready-stock`): one-of-a-kind bags, each with its own pattern and code (for example `RS-0042`). A bag disappears from the site as soon as the admin marks it sold.

Every product and bag can have **several photos** (up to 10). The first photo is the cover: it is shown on cards, in the home Showcase, in the cart and in the WhatsApp order message. Detail pages show all photos in a gallery with clickable thumbnails.

The repository and database keep the internal name `fatrah`; the brand name shown to customers is **Fat_Rahz Batik** (defined once in `lib/site.ts`).

## Look and feel

A clean light layout with six brand colours, defined in `app/globals.css` and used through Tailwind tokens (`tailwind.config.ts`):

| Token | Hex | Used for |
| --- | --- | --- |
| `midnight` | `#06141B` | Primary text, footer, dark bands |
| `deep` | `#11212D` | Primary buttons (including WhatsApp), active states, Ready Stock badge |
| `dusk` | `#253745` | Button hover, secondary dark accents |
| `steel` | `#4A5C6A` | Secondary text, muted icons |
| `silver` | `#9BA8AB` | Borders, dividers, Pre-Order badge outline |
| `mist` | `#CCD0CF` | Page background and card surfaces |

The public storefront uses only these six colours. The admin area also has a `danger` red, used only for Delete buttons and error messages. Tests keep the storefront inside the palette.

## Local setup

1. Use Node 22+ (required by supabase-js; set by `.nvmrc` / `engines`), then `npm install`.
2. Copy `.env.example` to `.env.local` and fill it in. Point it at **fatrah-staging** unless you are deliberately working on production. Set `SUPABASE_TARGET=staging`.
3. Apply the migrations in `supabase/migrations/` to the project (SQL editor or `supabase db push`). Staging first, then prod.
4. Seed the sample data: `npm run seed` (products everywhere; product options and sample ready-stock bags on staging only).
5. `npm run dev` and open http://localhost:3000.

## Admin

The admin lives at `/admin` (not linked from the site, not indexed). Content is managed with full create, edit and delete for pre-order products (with options) and ready-stock bags.

**Photos.** Each item has a photo manager: paste several links (one per line) or upload several files to Cloudinary, preview them, reorder them with the arrows, make any photo the cover, and remove photos. Up to 10 photos, JPG/PNG/WebP up to 8 MB each. A link can only be added once per item. Uploaded files are deleted from Cloudinary when removed and saved, or when the item is deleted.

**Options.** A pre-order product can have options: any choices the customer picks from, such as sizes (S, M, L) or materials (Kain Batik, Kain Pelikat), each with an optional price of its own. The product page shows them as **Option** (**Pilihan** in BM) and the WhatsApp message names the choice, for example `(Option: Kain Pelikat)`. Ready-stock bags are one-of-a-kind and keep a single **Size** field.

**Descriptions.** Each product has a Bahasa Melayu and an English description (at least one is required; bags may have none). Visitors see the one for the language they selected, and the other language when one is blank.
Set up the first admin **in each Supabase project** (staging and prod):

1. In the Supabase dashboard, Authentication → Providers → Email: turn **off** "Allow new users to sign up".
2. Authentication → Users → Add user (email and password, confirm the email).
3. In the SQL editor: `insert into public.admin_users (user_id) values ('<that user id>');`
4. Sign in at `/admin/login`.

Only users on the `admin_users` list can write; every write is enforced by row-level security, so the deployed app never needs the service-role key.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js dev server, production build, serve build |
| `npm run lint` | `next lint` (config in `.eslintrc.json`) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test:unit` | Vitest unit tests (offline) |
| `npm run test:integration` | Vitest integration tests against **fatrah-staging** (needs `SUPABASE_TARGET=staging`) |
| `npm run test:e2e` | Playwright end-to-end tests (`PLAYWRIGHT_BASE_URL` selects the target) |
| `npm run seed` | Seed products (and, on staging, options and sample bags). Needs the service-role key and `SUPABASE_TARGET` |

## CI/CD & Deployment

GitHub Actions runs `lint`, `typecheck`, `unit` and `integration` as required checks on `main`; Vercel deploys previews per PR and production on merge to `main`. Branch protection, secrets, the two-project environment wiring, the rollout checklist and troubleshooting are in [docs/deployment.md](docs/deployment.md).

Quick troubleshooting:

- `Node.js detected but native WebSocket not found`: you are running on Node < 22.
- `Could not find the table ... in the schema cache` or `column ... does not exist`: apply the migrations (the latest adds the photo lists), then run `notify pgrst, 'reload schema';`.
- `SUPABASE_TARGET is not set`: add `SUPABASE_TARGET=staging` to `.env.local`.

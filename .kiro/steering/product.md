# Product

**Fat_Rahz Batik** is a bilingual (English / Bahasa Melayu) store for bags and creative crafts made from **batik and kain pelikat**. A business that began in 2014, 100% handmade with close attention to detail, for all ages (casual daily wear to classic elegance). Locations: **Terengganu & Damansara, PJ**.

**Copy rules.** Say "batik and kain pelikat" (BM: "kain batik dan kain pelikat"), never only Terengganu batik. Do not claim that artisans draw wax, dye or boil cloth, and do not invent named people, hardware or stitch details. The old "artisan / wax / dye" story and the "Honest about the cloth" section were removed on purpose and must not come back. The tagline (home banner) and home introduction are owner-supplied text in `context/LanguageContext.tsx`, and the Who We Are text is in `content/about.ts`. Do not reword them.

The user-facing brand name is exactly **Fat_Rahz Batik** (`SITE_NAME` in `lib/site.ts`). The repository and database keep the internal name `fatrah`.

## Two ways to buy

- **Ready Stock** (`/ready-stock`): each physical bag is one-of-a-kind with its own pattern and code (e.g. `RS-0042`). Quantity is always 1. Sold bags disappear from the public site immediately (RLS only exposes `status = 'available'`). Nothing is reserved when a customer taps WhatsApp; the admin marks the bag sold after confirming in chat.
- **Pre-order** (`/pre-order`, `/products/[id]`): designs sewn to order, with optional **options** and a quantity. An option is any choice the customer makes: a size (S, M, L), a material (Kain Batik, Kain Pelikat) or another tag, each with an optional price of its own. The selector is labelled **Option** (BM **Pilihan**) and the chosen option goes into the WhatsApp message as `(Option: Kain Pelikat)` / `(Pilihan: Kain Pelikat)`. Ready-stock bags keep their single **Size** field. Lead time is 2–4 weeks and is mentioned only for pre-order items.

## Photos

Every product and bag has an ordered list of 1 to 10 photos (`image_urls`). The **first photo is the cover**: it is used on cards, the home Showcase, the cart and the WhatsApp message (each item's cover link sits on the line below it). Cards with more than one photo show a small camera-and-count pill. Detail pages show a gallery: a large preview, clickable thumbnails, arrows, keyboard arrows and swipe. Each bag has its own page, and the gallery shows only that bag's photos and starts at its first photo.

## What it does

- Marketing homepage (hero, showcase, "Ready now" strip, pre-order preview, banner), pre-order and ready-stock catalogs, detail pages, and an Our Story page.
- Client-side cart with two line types (pre-order with option and quantity, ready-stock bag with code). The cart builds a message and opens a `wa.me` link. There is no payment gateway and **no delivery fee on the site**; the cart and message say the delivery fee is confirmed on WhatsApp.
- **WhatsApp is the sole ordering and contact channel.** Follow links: Instagram `@beg_batik` and Threads `@beg_batik` (see `SOCIAL_LINKS`). No marketplace links.
- Site-wide EN / BM toggle.
- Protected admin (`/admin`) with full create, edit and delete for pre-order products (with options) and ready-stock bags, quick Available/Sold toggle, and a photo manager: paste several links or upload several files to Cloudinary, preview, reorder, make any photo the cover, remove.

## Key conventions

- All user-facing copy must exist in both `en` and `ms`. Short strings go in the `LanguageContext` dictionary; the Our Story copy is in `content/about.ts`; product descriptions carry `descriptionEn` and `descriptionMs` and are shown one language at a time: the description for the active language, or the other one when it is blank (`pickLocalized`). A product needs at least one description (the admin form lists Bahasa Melayu first); a bag may have none.
- Prices are stored as `numeric(10,2)` ringgit (`price_myr`) and shown as `RM 480` / `RM 480.50` via `formatMyr`.
- Status badges: **Ready Stock** is a solid Deep Slate badge; **Pre-Order** is a Cool Silver outline badge.
- Look and feel: clean light layout in the six-colour palette (Midnight, Deep Slate, Muted Slate, Steel Grey, Cool Silver, Light Mist), a dark Midnight footer, colourful batik and kain pelikat photos standing out against the neutral surfaces. The WhatsApp button is Deep Slate with the WhatsApp icon. Fully responsive from 320px to 1440px.

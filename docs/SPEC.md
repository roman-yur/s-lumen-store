# SashaLumen Shop: Technical Specification

> Audience: GitHub Copilot (coding agent + chat) and the human owner.
> Read `AGENTS.md` first for rules. This file is the source of truth for WHAT to build.
> Work milestone by milestone (section 17). One issue = one PR. Do not build ahead.

## 1. Product context

- Small German online shop: hand-poured candles and scented wax sachets (brand "Sasha Lumen", tagline "Leise warm Licht.").
- Market: Germany only. Language: German only (v1). Currency: EUR.
- ~14 products at launch. Catalog is edited by a non-developer (owner's wife) in a CMS.
- Customers check out as guests. NO user accounts, NO user database.
- Design reference: a Figma Make export (React) provided in `/design-reference`. Use it as a visual reference only. Re-implement in Next.js with Tailwind. Do not copy mock data or dummy logic.

## 2. Scope

In scope (v1): landing page, category pages, product pages, cart, Stripe Checkout, order notification, legal pages, SEO basics, Sanity Studio for catalog.
Phase 2: verified-purchase reviews, blog, newsletter.
Non-goals: user accounts, wishlists, multi-language, multi-currency, inventory counters, own payment form, admin panel written from scratch.

## 3. Stack

| Layer           | Choice                                                   |
| --------------- | -------------------------------------------------------- |
| Framework       | Next.js (latest stable, App Router), TypeScript `strict` |
| Styling         | Tailwind CSS, design tokens in CSS variables             |
| CMS             | Sanity (free plan), Studio embedded at `/studio`         |
| Payments        | Stripe Checkout (hosted page), server-created Sessions   |
| Hosting         | Vercel (function region `fra1`), preview deploy per PR   |
| Email           | Resend (order notification, phase 2 review invites)      |
| Validation      | Zod                                                      |
| Tests           | Vitest (unit), Playwright (e2e + axe a11y)               |
| Quality         | ESLint, Prettier, Husky + lint-staged, GitHub Actions    |
| Package manager | pnpm                                                     |

Pin exact versions in `package.json` after install. Do not add dependencies that are not listed here without a note in the PR explaining why.

## 4. Architecture and data flow

```
Owner/wife -> Sanity Studio (/studio) -> Sanity dataset "production" (public, no PII)
Visitor -> Next.js (Vercel) -- GROQ --> Sanity   (server components, ISR, tag revalidation)
Cart: client state in localStorage: [{ productId, quantity }]
Checkout: POST /api/checkout -> re-read prices from Sanity -> Stripe Checkout Session -> redirect
Stripe -> POST /api/stripe/webhook (checkout.session.completed) -> email notification to owner
Sanity -> POST /api/revalidate (webhook, secret) -> revalidateTag("sanity")
```

Rules that follow from this:

- The browser is never trusted for prices. Only `productId` and `quantity` come from the client.
- Sanity dataset is public: never write personal data into it.
- No database in v1. Stripe is the source of truth for orders.

## 5. Repository structure

```
/app
  [locale]/layout.tsx              root layout (html lang, next-intl provider)
  [locale]/(shop)/page.tsx         landing
  [locale]/(shop)/candles/page.tsx category pages: candles, sachets, gift-sets (internal names, see section 20)
  [locale]/(shop)/product/[slug]/page.tsx
  [locale]/(shop)/cart/page.tsx
  [locale]/(shop)/thank-you/page.tsx
  [locale]/(legal)/imprint|privacy|terms|withdrawal|shipping-payment/page.tsx
  (tools)/layout.tsx               root layout for /studio and /_dev/ui (no locale handling)
  api/checkout/route.ts
  api/cart/validate/route.ts
  api/stripe/webhook/route.ts
  api/revalidate/route.ts
  studio/[[...tool]]/page.tsx
  sitemap.ts, robots.ts, not-found.tsx
/proxy.ts      next-intl request interception (Next.js 16 name for middleware)
/messages     de.json (UI strings by feature namespace)
/components   ui primitives (Button, Badge, SectionHeading) and feature components
/lib
  sanity/{client.ts,queries.ts,image.ts}
  stripe.ts
  cart/{types.ts,store.tsx,pricing.ts}
  env.ts                           Zod-validated env, fail fast
  i18n/{routing,navigation,request,localized,metadata,sitemap}.ts
/content      static German copy and legal texts (mdx)
/sanity       schemaTypes, structure, sanity.config.ts
/tests        unit/ and e2e/
/docs         SPEC.md, LAUNCH.md, agent-lessons.md, decisions/ (ADRs)
/design-reference                  Figma Make export (read-only reference)
```

## 6. Sanity data model (v1)

**product**

- `name` string, required
- `slug` slug from name, required, unique
- `category` reference to category, required
- `shortDescription` text, max 160 (used for cards + meta description)
- `description` Portable Text (basic blocks only)
- `images` array of image with required `alt` (hotspot on), min 1, max 8
- `price` number EUR, required, min 0.5, max 2 decimals (display price incl. VAT)
- `compareAtPrice` number, optional
- `scentNotes` array of string (e.g. "Vanille", "Zeder"). Only for products without scent choice; the frontend uses it as a fallback when `scents` is empty
- `scents` array of `productScent` objects `{ scent: reference to scent (strong, filter active != false), inStock: boolean default true }`, optional (empty = single variant), no scent referenced twice. Price does not vary by scent in v1
- `burnTimeHours` number, optional; `weightGrams` number, optional; `dimensions` string, optional
- `badge` enum: none | neu | bestseller | limitiert
- `inStock` boolean, default true (owner toggles manually; out-of-stock products cannot be checked out)
- `sortOrder` number, default 100
- `seoTitle`, `seoDescription` optional overrides

**scentFamily**: `name` required, `slug` required unique (German words, no "and"), `description` text max 240, `image` (imageWithAlt, optional), `sortOrder` default 100. A family used by a scent cannot be deleted (strong reference).

**scent** (reusable, managed once): `name` required, `slug` required unique, `family` reference to scentFamily (required unless `isUnscented`), `image` (imageWithAlt, square swatch; missing image is a warning, not an error, unless `isUnscented`), `description` text max 200, `notes` array of string, `isUnscented` boolean default false ("Ohne Duft" is a normal scent with this flag), `active` boolean default true (off = hidden on all products), `sortOrder` default 100. A scent used by a product cannot be deleted (strong references).
Effective availability of a scent on a product = `product.inStock && scent.active !== false && productScent.inStock !== false` (`isScentSelectable` in `lib/catalog/product.ts`). Product queries return `scents` (each with optional `family`) as an always-present array, sorted by `sortOrder`, then name, with inactive scents and dangling references dropped.

**Rule:** `category` means product TYPE (Kerzen, Duftsäckchen, Geschenksets). Scent families are their own document type (`scentFamily`).

**category**: `title`, `slug`, `typeKey`, `description`, `image`, `sortOrder`. `typeKey` is a required string (dropdown `candles` | `sachets` | `sets`, German title "Typ-Schlüssel"), unique across categories, and is the stable identifier of the product type. Slugs are display/URL data and are NOT identifiers (URLs will be localized in I18N-1). Code identifies categories by `typeKey` (`CategoryTypeKey` in `lib/catalog/category-type.ts`); while a key is missing it is derived from the slug (`kerzen`→`candles`, `duftsaeckchen`→`sachets`, `geschenksets`→`sets`) and flagged `legacyKey`. Category links go through `categoryHref(typeKey)` in `lib/routes/categories.ts`. `pnpm check:catalog` is a read-only data check.
**siteSettings** (singleton): shop name, contact email, free-shipping threshold (EUR), announcement bar text, social links.
Studio requirements: custom structure with Produkte / Kategorien / Düfte / Duftfamilien / Einstellungen; German field titles and helper text for every field; preview shows image + name + price; singleton for settings. The editor must never see English or technical jargon.

Phase 2 type **review**: `product` ref, `rating` 1..5, `text`, `displayName`, `verifiedPurchase` boolean, `status` pending | approved, `createdAt`. No e-mail or order id stored in Sanity.

## 7. Pages and behaviour

- **Landing**: sections as in the design reference (hero, trust bar, categories, bestsellers, brand story, benefits, scent guide, gift banner, FAQ, newsletter placeholder). Product data from Sanity, other German copy static in `/content`.
- **Category / product listing**: server-rendered, sorted by `sortOrder`. Product card shows image, name, scent notes, price "inkl. MwSt.", badge, add-to-cart.
- **Product page**: gallery, price incl. VAT + shipping note linking to /versand-zahlung, scent notes, details, add-to-cart, JSON-LD `Product` with `Offer` (no `AggregateRating` until real reviews exist).
- **Cart page and mini-cart drawer**: line items, quantity 1..10, subtotal, shipping hint (free shipping progress bar), CTA "Zur Kasse". The final purchase button is on the Stripe page, which uses the legally required wording.
- **/danke**: confirmation, clears cart. Reads `session_id` only to show a generic message; no personal data displayed.
- **404**, empty-cart state, error states all in German.

## 8. Cart (client)

- Store: React context + `useReducer`, persisted to `localStorage` key `sl_cart_v1`, shape `{ productId: string; scentId?: string; quantity: number }[]`. Line item identity is `productId` + `scentId` (the same product with different scents is a separate line).
- On load, cart is revalidated against the server (`GET /api/cart/validate?ids=`), which returns current name, price, image, availability. Remove or flag unavailable items.
- Pure functions in `lib/cart/pricing.ts` (subtotal, shipping, free-shipping progress) must be unit-tested.
- No cookies, no third-party storage. localStorage is used for functionality only.

## 9. Checkout API contract

`POST /api/checkout`

- Body (Zod): `{ items: { productId: string; scentId?: string; quantity: int 1..10 }[] }`, 1..20 items, no duplicate `productId` + `scentId` pairs.
- Server steps:
  1. Validate body. Reject with 400 on failure.
  2. Fetch products by ids from Sanity with `useCdn: false`, where `inStock == true`.
  3. If any requested item is missing or out of stock: 409 `{ unavailable: string[] }`.
     3a. If the product has scents, `scentId` must belong to the product, the scent must be active and in stock (see availability rule in section 6); otherwise 409. The scent name goes into the Stripe line item name (e.g. "Duftkerze Classic – Winter Pine") and into the session metadata.
  4. Build `line_items` with `price_data` (currency `eur`, `unit_amount = Math.round(price*100)`, name, image URL).
  5. Compute subtotal server-side; choose shipping rate: free if subtotal >= threshold (from siteSettings), else standard (`STRIPE_SHIPPING_RATE_STANDARD`, `STRIPE_SHIPPING_RATE_FREE` env ids).
  6. Create Session: `mode: "payment"`, `locale: "de"`, `shipping_address_collection: { allowed_countries: ["DE"] }`, `shipping_options`, `success_url: {SITE_URL}/danke?session_id={CHECKOUT_SESSION_ID}`, `cancel_url: {SITE_URL}/warenkorb`, `metadata: { cart: JSON of {id,qty} }`.
  7. Payment methods come from the Stripe Dashboard (dynamic payment methods): enable card, PayPal, SEPA debit, Klarna, Apple/Google Pay as available for the account. Do not hardcode `payment_method_types`.
- Response: `200 { url }`. Errors: 400, 409, 429, 500 with `{ error: string }` (German user-facing message, no internals).
- Rate limit: simple per-IP limit is acceptable for v1 (document the limitation).
- Tax: controlled by env `TAX_MODE` = `kleinunternehmer` | `standard`. See open question Q1. Keep this isolated in one function.

## 10. Webhook

`POST /api/stripe/webhook`

- Verify signature with `STRIPE_WEBHOOK_SECRET` using the raw body (`await req.text()`). Reject otherwise.
- Handle `checkout.session.completed`: fetch session with line items, send a plain summary e-mail to the owner via Resend (order number, items, shipping address, amount). Return 200 quickly.
- Known limitation v1: no dedupe store; Stripe retries could produce a duplicate notification. Acceptable. Log the event id.
- Ignore other event types (return 200).

## 11. SEO and performance

- Per-page `generateMetadata` (title, description, canonical, Open Graph). `sitemap.ts` includes products and categories. `robots.ts` disallows `/studio`, `/api`.
- JSON-LD: `Organization` on landing, `Product` on product pages, `BreadcrumbList`.
- ISR with tag `sanity`; `/api/revalidate` verifies a shared secret (Sanity GROQ webhook).
- Images via `next/image` with Sanity CDN, explicit sizes, AVIF/WebP, correct `alt`.
- Fonts self-hosted through `next/font` (no Google Fonts CDN requests; relevant for German data protection).
- Targets (mobile Lighthouse): Performance >= 90, Accessibility >= 95, SEO >= 95.
- `lang` on `<html>` comes from the active locale (`de`). Canonical and `alternates.languages` are built by `lib/i18n/metadata.ts` for enabled locales only (plus `x-default`); `app/sitemap.ts` uses the same route config. See section 20.

## 12. German compliance checklist (engineering view, not legal advice)

The owner must confirm texts with a lawyer or a legal-text service. Engineering provides the places for them:

- Pages: Impressum, Datenschutzerklärung, AGB, Widerrufsbelehrung (+ Muster-Widerrufsformular), Versand & Zahlung. Linked in the footer on every page. Text lives in `/content/legal/*.mdx` with a clear `TODO(owner)` marker until filled.
- Prices shown "inkl. MwSt." (or the Kleinunternehmer note per Q1) plus shipping costs reachable from every price.
- The order button wording on Stripe's page must be a clear payment obligation; verify in Stripe test mode that the German Checkout shows it.
- No third-party trackers or marketing cookies in v1, so no consent banner. If analytics or embeds are added later, a consent mechanism is required first.
- No external CDNs for fonts, scripts or images other than Sanity CDN and Stripe.
- Packaging register (LUCID) and tax status are owner tasks, see `docs/LAUNCH.md`.

## 13. Security

- Secrets only in environment variables, validated by `lib/env.ts`. Never import server env in client components. `.env*` ignored by git except `.env.example`.
- Stripe: restricted key where possible. Webhook signature required.
- Sanity: public read for production dataset (no PII). Write token only server-side, only for phase 2.
- Validate all inputs with Zod. Never trust client prices or totals.
- HTTP security headers in `next.config` (CSP allowing self, Sanity CDN, Stripe; X-Content-Type-Options; Referrer-Policy; frame-ancestors).
- Dependabot for npm and GitHub Actions. `pnpm audit` in CI (non-blocking at first).

## 14. Testing strategy

- Unit (Vitest): cart reducer, pricing/shipping, Zod schemas, price-to-cents conversion, GROQ result mappers.
- API tests: `/api/checkout` with mocked Sanity and Stripe clients: tampered price ignored, out-of-stock 409, bad body 400, shipping rate selection around the threshold, quantity limits.
- E2E (Playwright, against `next start` with the Sanity development dataset): browse, add to cart, change quantity, persistence after reload, checkout call returns a Stripe URL (stop at the redirect, do not drive Stripe's hosted page), 404 page, legal pages exist.
- A11y: `@axe-core/playwright` on landing, product, cart. No serious/critical violations.
- Manual (owner) before launch: full test purchase in Stripe test mode, then one real small purchase in live mode and a refund.

## 15. Environments and infrastructure

| Env        | Purpose     | Sanity dataset | Stripe    | URL            |
| ---------- | ----------- | -------------- | --------- | -------------- |
| local      | development | `development`  | test mode | localhost:3000 |
| preview    | per PR      | `development`  | test mode | Vercel preview |
| production | live        | `production`   | live mode | custom domain  |

- Sanity free plan allows 2 datasets: use exactly `production` and `development`. Verify current plan limits and commercial-use terms on sanity.io before launch.
- Stripe CLI for local webhooks: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.
- Vercel: env vars per environment, region `fra1`, production branch `main`, preview for PRs. Domain + HTTPS via Vercel.
- GitHub: `main` protected, PR required, required checks `ci / verify` and `ci / e2e`. Squash merge. Dependabot enabled.
- `.env.example` documents every variable.

## 16. Agent harness (how Copilot is set up to work on this repo)

Principle: start minimal, add only after a real, repeated failure. Every addition is traced in `docs/agent-lessons.md`.

1. **Do not repeat yourself**: rules live in `AGENTS.md` (+ short pointer in `.github/copilot-instructions.md`). Repeatable tasks live as prompt files in `.github/prompts/`. Tools via `.vscode/mcp.json` (GitHub, Playwright). Recurring checks run in CI, not in chat.
2. **Do not trust claims, require evidence**: the PR template requires commands run and their output. CI is the judge, not the agent's summary. Husky pre-commit runs lint-staged and typecheck (the equivalent of hooks). Branch protection blocks merge on red.
3. **Plan first**: every issue starts with a plan comment (prompt `plan-feature`) that the owner approves before code.
4. **Independent review**: Copilot code review on each PR (prompt `review-pr`) plus a human read of the diff, with extra attention on `/app/api/**` and anything touching money. The agent that wrote the code does not approve it.
5. **Let the agent run the result**: Playwright MCP + `pnpm test:e2e` + Vercel preview URL in the PR (prompt `verify-checkout`).
6. **Time-box**: if an issue does not converge after 2 failed attempts, stop, record what failed in `docs/agent-lessons.md`, and split the issue.
   Verify current names and availability of Copilot features (coding agent, custom instructions, prompt files, MCP) in the GitHub docs; they change often.

## 17. Backlog (create these as GitHub issues, in order)

**M0 Bootstrap and harness**

- M0-1 Init Next.js + TS strict + Tailwind + pnpm, `lib/env.ts`, ESLint/Prettier, Husky + lint-staged. AC: `pnpm lint && pnpm typecheck && pnpm build` green.
- M0-2 Vitest + Playwright skeleton, CI works, branch protection configured by owner. AC: CI green on the skeleton.
- M0-3 Design tokens and base components from the design reference (Button, Badge, SectionHeading, Container), self-hosted fonts. AC: demo page `/_dev/ui` (404 in production, excluded from sitemap).

**M1 Sanity**

- M1-1 Studio at `/studio`, schemas product/category/siteSettings, German labels, custom desk structure. AC: owner can create a product with images in Studio.
- M1-2 Sanity client, GROQ queries, typed mappers, seed script for 3 demo products in `development`. AC: unit tests on mappers.
- M1-3 Scent families, scents, product scent options, queries, mappers, revalidation and seed (data layer only, no UI). AC: unit tests for mappers, `getScentFamilies`, `getScents`, `isScentSelectable`, `validateUniqueScents`, conditional family validation; revalidation accepts `scent` and `scentFamily`.
- M1-4 Category `typeKey` (stable identifier), `categoryHref`, landing links via `typeKey`, read-only `pnpm check:catalog`. AC: unit tests for mappers (incl. slug fallback) and `buildCatalogReport`. The category routes `/kerzen`, `/duftsaeckchen`, `/geschenksets` arrive with M2-2 (links 404 until then); URLs will be localized in I18N-1, which replaces `categoryHref`.

**M2 Catalog**

- M2-1 Landing page. M2-2 Catalog `/shop`, `/kerzen`, `/duftsaeckchen`, `/geschenksets`, `/duefte` with filters. M2-3 Product page + JSON-LD. M2-4 Header/footer/nav/mobile menu. M2-5 Revalidation webhook. M2-6 ScentSelector UI on the product page (swatches, unavailable scents disabled, scent name in cart). M2-7 Landing sections: shared Neu/Bestseller showcase, carousels per product type, scent block. AC each: responsive at 360/768/1440, axe clean, Lighthouse targets met on preview.

**M3 Cart**

- M3-1 Cart store + persistence + pricing utils (unit tests). M3-2 Mini-cart drawer + cart page + validate endpoint. AC: reload keeps the cart; unavailable items handled.

**M4 Checkout**

- M4-1 `/api/checkout` per section 9 with tests. M4-2 `/danke`, cancel flow, error UX. M4-3 Webhook + Resend notification. AC: test-mode purchase works end to end with the 4242 test card; tampered-price test passes.

**M5 Legal and polish**

- M5-1 Legal page shells + footer links + versand-zahlung. M5-2 Security headers, robots, sitemap, 404, favicon/OG images. AC: section 12 satisfied except owner-provided texts.

**M6 Launch**

- M6-1 Production env, domain, live Stripe keys, live smoke test, rollback note. AC: `docs/LAUNCH.md` fully ticked by the owner.

**I18N (German only at launch)**

- I18N-1 i18n foundation: next-intl, locale routing with localized pathnames, `messages/de.json`, locale-aware data layer with `pickLocalized`, metadata/sitemap helpers, navigation wrapper + ESLint rule. AC: German site unchanged, `/en` returns 404.
- I18N-2 English: `messages/en.json` and pathnames for `en`, enable via `ENABLED_LOCALES`.
- I18N-3 Sanity content localization and migration (plain strings to `{ _key, value }` arrays).
- I18N-4 Language switcher, hreflang, Stripe/e-mail/legal in English.

**Phase 2 (separate planning)**: verified-purchase review flow with signed tokens, Resend invites, moderation in Studio, `AggregateRating` markup only after real reviews exist.

## 18. Definition of Done (every PR)

- `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` pass locally and in CI; e2e green when UI or checkout is touched.
- New logic has tests. Bug fixes have a regression test.
- No secrets, no `console.log` leftovers, no `any` without justification.
- UI: German copy, responsive, keyboard accessible, `alt` texts, axe clean.
- PR description filled per template with evidence (commands and output, preview URL, screenshots for UI).
- Docs updated if behaviour, env vars or architecture changed.

## 20. Internationalization

Foundation from I18N-1. German is the only enabled locale; English is planned.

- Library: `next-intl` (exact version pinned). Request interception lives in `proxy.ts` (the Next.js 16 name for `middleware`).
- Locales: `PLANNED_LOCALES = de, en`; `ENABLED_LOCALES` (in `lib/i18n/routing.ts`) controls what is served. `de` is the default with no URL prefix (`localePrefix: "as-needed"`). `/en/...` returns 404 while `en` is not enabled. A unit test fails if an enabled locale lacks a pathname for any canonical route.
- Internal routes are English and fixed in code; public paths are localized. Studio, `/api/**`, `/_next`, `/_dev` and static files are excluded from locale handling.
- All internal links, redirects and navigation hooks come from `lib/i18n/navigation.ts`. Raw `next/link` is blocked by ESLint.
- UI strings live in `messages/<locale>.json` (namespaced by feature). Sanity content and legal texts (mdx) are not part of the messages.
- Catalog and home data functions take a `locale`; text fields are read only via `pickLocalized(value, locale)` (plain string today, `{ _key: locale, value }[]` later, fallback German).
- Price and date formatting use the active locale (`lib/site/format.ts`).

| Canonical route     | German path        |
| ------------------- | ------------------ |
| `/`                 | `/`                |
| `/shop`             | `/shop`            |
| `/candles`          | `/kerzen`          |
| `/sachets`          | `/duftsaeckchen`   |
| `/gift-sets`        | `/geschenksets`    |
| `/scents`           | `/duefte`          |
| `/product/[slug]`   | `/produkt/[slug]`  |
| `/cart`             | `/warenkorb`       |
| `/thank-you`        | `/danke`           |
| `/imprint`          | `/impressum`       |
| `/privacy`          | `/datenschutz`     |
| `/terms`            | `/agb`             |
| `/withdrawal`       | `/widerruf`        |
| `/shipping-payment` | `/versand-zahlung` |

Adding English requires: `messages/en.json`, `en` pathnames for every canonical route, content localization in Sanity (I18N-3), hreflang/alternates and a language switcher (I18N-4), and a legal review of translated legal texts.

## 19. Open questions for the owner (answer before M4)

- Q1. Tax status: Kleinunternehmer (§19 UStG, no VAT shown) or regular VAT? Ask a Steuerberater. Affects `TAX_MODE`, invoice wording and price display.
- Q2. Shipping: flat rate amount, free-shipping threshold, carrier (DHL), delivery time statement.
- Q3. Domain name and e-mail address for notifications and Impressum.
- Q4. Who writes and legally reviews the legal texts.
- Q5. Gift wrapping, personalization or pre-orders in v1? (Currently out of scope.)
- Q6. Which payment methods are actually enabled in the Stripe account.

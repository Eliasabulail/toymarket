# ToyMarket — سوق الألعاب

A bilingual (English / Arabic, full RTL) toys marketplace. Buyers shop
toys across many sellers in one catalog, one cart and one checkout;
sellers run their own shops and list products; the platform takes a
commission per sale (default 10%). An AI Gift Finder searches the whole
catalog in English or Arabic, compares toys, and adds to cart. Sellers
get an AI listing assistant.

**Runs with zero keys** in demo mode: 4 seeded toy shops, **160 toy
products** (8 categories × 20) with real photos and Arabic
titles/descriptions, age filtering (0–2 / 3–5 / 6–8 / 9–12), demo
accounts, a bilingual mock Gift Finder, and Cash on Delivery fully
working.

**Deploy free + install on iPhone (PWA):** see [DEPLOY.md](DEPLOY.md) —
Render (API) + Vercel (web) free tiers, step by step, with the
demo-mode safety warnings. Product spec: [SPEC.md](SPEC.md).

## The demo catalog

| Category | Slug | Products |
| --- | --- | ---: |
| Building & Blocks · البناء والمكعبات | `building` | 20 |
| Plush & Soft Toys · الدمى المحشوة | `plush` | 20 |
| Cars & Vehicles · السيارات والمركبات | `cars` | 20 |
| Dolls & Playsets · الدمى وأطقم اللعب | `dolls` | 20 |
| Puzzles & Brain Games · الألغاز وألعاب الذكاء | `puzzles` | 20 |
| Outdoor & Sports · الهواء الطلق والرياضة | `outdoor` | 20 |
| Learning & STEM · التعليم والعلوم | `learning` | 20 |
| Board & Family Games · ألعاب الطاولة والعائلة | `games` | 20 |

| Shop | Slug | Focus | Products |
| --- | --- | --- | ---: |
| PlushWorld · عالم الدمى المحشوة | `plushworld` | Plush toys and dolls | 35 |
| BlockLand · أرض المكعبات | `blockland` | Blocks, magnetic tiles, puzzles | 40 |
| ZoomToys · زوم للألعاب | `zoomtoys` | Cars, trucks, outdoor gear | 40 |
| LearnPlay · تعلّم والعب | `learnplay` | Learning toys, STEM, family games | 45 |

Every product has an English and Arabic title/description, an age range
(`ageMin`/`ageMax`), a safety badge (`EN71` / `ASTM F963`) where
applicable, and a real product photo. Prices run $8.99–$79.99.

> **Catalog photo caveat.** The 160 demo photos are hotlinked
> retailer/manufacturer and free mock-data images, verified live when
> the catalog was baked in. They are fine for a demo, but they are not
> licensed for commercial use and a host can move or block them later.
> Replace them with seller-uploaded or licensed photos before charging
> real money. Product names are generic (no real toy brands) and safety
> badges are demo data, not certifications.

## Run it locally

Prerequisites: Node.js 20+.

```bash
corepack enable && corepack prepare pnpm@9.15.0 --activate
cd toymarket
pnpm install
pnpm --filter @toymarket/shared build
pnpm dev
```

Then open:

- Marketplace: http://localhost:3000
- AI Gift Finder: http://localhost:3000/chat
- Seller Center: http://localhost:3000/seller
- Platform admin: http://localhost:3000/platform
- API health: http://localhost:3001/health

Useful API checks:

```bash
curl http://localhost:3001/health
curl "http://localhost:3001/products?limit=100"            # first 100 of 160
curl "http://localhost:3001/products?limit=100&offset=100" # remaining 60
curl "http://localhost:3001/products?age=3-5&limit=100"    # age-filtered
curl http://localhost:3001/categories                      # 8 categories, 20 each
```

Checks: `pnpm build`, `pnpm lint`, `pnpm typecheck`, `pnpm test`
(API unit tests).

## Demo accounts (password `demo1234`)

| Role | Email | What to try |
| --- | --- | --- |
| Buyer | `buyer@demo.toymarket.app` | Orders with per-shop tracking, wishlist, dispute |
| Seller | `seller@demo.toymarket.app` | PlushWorld — plush toys and dolls |
| Seller | `seller2@demo.toymarket.app` | BlockLand — blocks and puzzles, COD orders |
| Seller | `seller3@demo.toymarket.app` | ZoomToys — cars and outdoor toys |
| Seller | `seller4@demo.toymarket.app` | LearnPlay — learning toys and family games |
| Admin | `admin@demo.toymarket.app` | Platform dashboard, shop approval, disputes, payouts |

Coupons to try: `WELCOME10` (10% platform-wide), `PLUSH15`,
`BLOCK10`.

## Language (EN / AR)

The whole UI is bilingual with a language toggle; Arabic renders
right-to-left. The choice is stored in the `toymarket-locale` cookie +
localStorage, so reloads keep it and the server renders matching
`<html lang/dir>`. Catalog content is bilingual too (`titleAr`,
`descriptionAr`, shop/category Arabic names) with English fallback.
The AI Gift Finder replies in the selected language
(`POST /chat/stream` with `locale: "ar"` returns Arabic).

## Mobile experience

App-style on phones (<768px), desktop unchanged, soft pastel theme:

- **Bottom tab bar**: Home, Categories, raised center **AI Chat**
  button, Cart with live item badge, Account. Safe-area aware; hidden
  on `/chat` and `/checkout`, which have their own bottom bars.
- Compact sticky header with search, category chips and age chips
  (0–2 / 3–5 / 6–8 / 9–12).
- Home: hero, category rail, flash deals as snap-scroll cards,
  2-column product grid with COD / free-shipping / safety badges.
- Product page: full-bleed gallery + sticky Add to Cart / Buy Now bar.
  Cart/checkout: sticky summary + CTA bars, large tappable payment
  radio cards (Paddle / Stripe / Cash on Delivery).
- 44px+ touch targets, 16px form text (no iOS focus zoom), loading
  skeletons, `viewport-fit=cover` + theme color for installed PWA use.

## Payments — honest status

Nothing fakes a payment. Checkout only offers methods valid for the
cart contents, and the API enforces the same rules:

| Method | Valid for | Gate | Notes |
| --- | --- | --- | --- |
| Paddle | Digital only | `PADDLE_API_KEY` + client token | Merchant of record; no physical goods. The toy catalog is physical, so Paddle applies only if a seller lists a digital product. |
| Stripe | Any | `STRIPE_SECRET_KEY` + publishable key | Env-gated. Stripe accounts are **not available to Palestine-based businesses**; this needs a supported-country account/entity. |
| Cash on Delivery | Physical only | Always on | Name/phone/address/city; seller confirms → ships → collects cash; earnings credited only after `delivered_paid`; flat COD fee (default $2, admin setting). |

Unconfigured providers show "not configured". In demo mode a clearly
labeled demo-pay simulation can mark an order paid (never a fake
charge); it is off in production unless `ALLOW_DEMO_PAY=true`.
Seller payouts are manual in phase 1 (bank transfer, recorded in the
payouts ledger) — split-payment rails do not serve Palestine.

## Environment variables

Everything is optional locally; zero keys = full demo mode. Copy
`.env.example` for the API and `apps/web/.env.example` to
`apps/web/.env.local` for the web app.

**API (Render):**

| Variable | Purpose |
| --- | --- |
| `ALLOW_DEMO_AUTH` | `true` enables seeded demo logins in production (private test only) |
| `ALLOW_DEMO_PAY` | `true` enables the demo-pay simulation in production (private test only) |
| `WEB_ORIGIN` | Exact web origin allowed by CORS, e.g. `https://toymarket.vercel.app` (no trailing slash) |
| `OPENROUTER_API_KEY` | Real AI Gift Finder + listing assistant; unset = bilingual mock |
| `OPENROUTER_MODEL` / `OPENROUTER_FALLBACK_MODEL` | Model overrides (defaults `openrouter/free`, `google/gemini-2.0-flash-001`) |
| `DATABASE_URL` | Supabase PostgreSQL connection string; unset = in-memory seed |
| `SUPABASE_URL` / `SUPABASE_ANON_KEY` | Supabase Auth; unset = demo auth |
| `PADDLE_API_KEY` / `PADDLE_ENV` | Paddle (digital only), `sandbox` or `live` |
| `STRIPE_SECRET_KEY` | Stripe (needs supported-country account) |
| `PORT` / `API_PORT` | Listen port; host-injected `PORT` wins over `API_PORT` (default 3001) |

**Web (Vercel):**

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | API base URL, e.g. `https://toymarket-api.onrender.com` (baked in at build time; redeploy after changing) |
| `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` | Paddle checkout overlay (digital only) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe in the browser |

## Stack

pnpm monorepo: `apps/web` (Next.js PWA, Zustand + TanStack Query,
Tailwind pastel theme), `apps/api` (NestJS), `packages/shared`
(shared types + Zod DTOs, `@toymarket/shared`). Supabase PostgreSQL +
pgvector via Drizzle when `DATABASE_URL` is set; in-memory demo seed
otherwise. OpenRouter for AI (free-model-first), Paddle/Stripe/COD for
payments. Hosting target: Vercel (web) + Render (API) + Supabase (DB).

## Current limits / stubs

- Demo data is in-memory: restarts reset signups, orders and edits
  back to the 160-toy seed. Postgres schema + seed script exist
  (`apps/api/src/db/`); write paths still run in memory in this phase.
- Paddle/Stripe webhooks are not wired yet; provider checkout shows
  "not configured" without keys and demo-pay is a labeled simulation.
- No image uploads yet (seller listings use gradient + emoji or a
  photo URL); no Konva personalization editor.
- Search is keyword-scored; the pgvector embedding column is ready for
  semantic search with an embeddings provider.
- Seller payouts are manual; no automatic payout rail for Palestine.

## Frontend component structure

Every component and screen lives in its own folder
(`apps/web/src/components/<Name>/`, screens in `apps/web/src/screens/<Name>/`):

- `index.tsx` — JSX render only (no fetch/adapter/formatting logic, no
  inline Tailwind class strings).
- `use<Name>.ts` — all state, effects, handlers, adapter/query/navigation
  calls and derived values. Omitted only for zero-logic presentational
  components (e.g. Mascot, EmptyState). Server screens keep the same file
  but export an async `get<Name>Data` loader instead of a client hook, so
  server/client boundaries are unchanged.
- `<Name>.styles.ts` — all Tailwind class strings, semantically named.
  Omitted only where a component renders no class names.
- `<Name>.constants.ts` / `<Name>.types.ts` — only where real constants or
  non-trivial types exist.

Route files under `apps/web/src/app/` are thin: they keep Next.js route
exports (`metadata`, `dynamic`, `generateMetadata` delegating to the screen
hook file) and render the matching screen component. Shared form primitive
styles (`inputCls`/`labelCls`) live in
`components/FormControls/FormControls.styles.ts` (styles-only folder).

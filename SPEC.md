# ToyMarket — سوق الألعاب — Specification

A bilingual (English / Arabic, full RTL) toys marketplace with AI
included: sellers list toys, buyers buy across all sellers in one
cart, the platform takes commission, and an AI Gift Finder helps
shoppers across the whole catalog in English or Arabic.

## 1. Model

- **Buyers** shop toys across all sellers in one catalog, one cart,
  one checkout. They filter by category, age bucket (0–2 / 3–5 / 6–8
  / 9–12), price, rating, shop and free shipping.
- **Sellers** run shops, list toys (EN + AR title/description, age
  range, safety badge), and fulfill their part of each order.
- **Platform** takes commission per sale (default 10%, configurable),
  approves/suspends shops, moderates listings, resolves disputes, and
  pays sellers manually in phase 1.
- **AI everywhere**: bilingual Gift Finder across the whole catalog,
  semantic-ready search, recommendations, seller listing assistant,
  dispute summaries.

Demo seed: 4 shops (PlushWorld, BlockLand, ZoomToys, LearnPlay),
8 categories × 20 = **160 toy products** with real photos, Arabic
titles/descriptions, age ranges and safety badges, plus seeded
orders (including COD), reviews, wishlist, coupons, a dispute and
payouts — every seeded row references a real toy product.

## 2. Money flow & payments

Platform collects payment, deducts commission, seller payout manual
(bank transfer, recorded in payouts ledger). Split-payment rails
(Stripe Connect / PayPal) do not serve Palestine, so phase 1 is
manual. The toy catalog is physical goods, so Cash on Delivery is the
primary working method.

| Method | Valid for | Gate | Notes |
| --- | --- | --- | --- |
| Paddle | Digital only | `PADDLE_API_KEY` + client token | Merchant of record; no physical goods. Only applies if a seller lists a digital product. |
| Stripe | Any | `STRIPE_SECRET_KEY` + publishable key | Env-gated. No Stripe accounts for Palestine-based businesses; needs a supported-country entity. |
| Cash on Delivery | Physical only | Always on | Name/phone/address/city; seller confirms → ships → collects; earnings credited only after `delivered_paid`; flat COD fee (default $2, admin setting). |

Checkout offers only methods valid for the cart contents; the API
enforces the same. Unconfigured providers show "not configured" with
a clearly labeled demo payment simulation — never a fake charge.
Demo auth/pay default OFF in production (`ALLOW_DEMO_AUTH` /
`ALLOW_DEMO_PAY` opt in for a private test deploy only).

Order status flows:

- Prepaid (Paddle/Stripe): `pending_payment → paid → shipped →
  delivered → completed` (digital: `paid → delivered` instantly).
- COD: `pending_confirmation → confirmed → shipped → delivered_paid`
  (or `refused` / `cancelled`, stock restored).

A multi-seller cart splits into one sub-order per shop, each with its
own status, commission and seller earnings computed from catalog
prices (never client input).

## 3. Language (i18n)

- Full EN/AR UI with RTL layout for Arabic; soft pastel theme.
- Locale persists in the `toymarket-locale` cookie + localStorage;
  the server renders matching `<html lang/dir>`.
- Catalog content is bilingual: `Product.titleAr/descriptionAr/
  shopNameAr`, `Category.nameAr/descriptionAr`, `Shop.nameAr/
  taglineAr` — all optional with English fallback.
- AI Gift Finder takes `locale` (`en` default, `ar` replies in
  Arabic); the no-key mock is bilingual too.

## 4. Pages

**Buyer storefront**

- Home: search + AI hero, age chips (0–2 / 3–5 / 6–8 / 9–12),
  category rail, flash deals with countdown, recommendations, top
  sellers, sell CTA
- Category / Search: filters (age, price, rating, seller, free
  shipping) + sorting (relevance, sold, price, rating, discount)
- Product: photo gallery (gradient + emoji fallback), price/discount,
  age range + safety badge, seller card + visit shop, delivery
  estimate, reviews + write review, related toys, add to cart / buy
  now / wishlist
- Shop page: seller storefront (EN/AR name and tagline), scoped AI
  chat entry
- AI Gift Finder: full page + floating widget, product cards in chat,
  quick prompts, replies in the selected language
- Cart: multi-seller, grouped by shop with per-shop subtotals
- Checkout: payment-method selector filtered by cart type, COD form,
  coupon, per-seller summary, order confirmation with sub-order status
- Account: orders with sub-order tracking + progress, cancel, confirm
  receipt, open dispute; wishlist; my reviews; disputes
- Auth: login/signup (buyer or seller), demo accounts
- Sell landing: pitch + create-shop flow (pending approval)

**Seller Center** (`/seller`)

- Dashboard: sales, earnings after commission, commission, orders to
  handle, top products, recent orders
- Products: list, create/edit/delete (EN/AR fields, age range, safety
  badge), AI listing assistant (keywords → title/description/tags)
- Orders: sub-orders with buyer/COD details, commission breakdown,
  status actions (confirm COD, ship, deliver, delivered & cash
  collected, refused, cancel)
- Promotions: shop coupons; flash deals via compare-at price
- Earnings & payouts: available balance (delivered only), pending,
  commission totals, payout request + history, manual-payout
  explanation
- Shop settings: name (EN/AR), slug, tagline (EN/AR), brand color

**Platform admin** (`/platform`)

- Overview: GMV, commission, orders, buyers, sellers, shops,
  products, open disputes
- Shops: approve pending, suspend/reactivate, per-shop
  revenue/commission
- Products: moderation (hide/reactivate)
- Orders: all orders with sub-order + commission view
- Disputes: AI summary, resolve/reject
- Payouts: mark manually paid
- Settings: commission rate, COD fee

## 5. AI system

- Agent loop in NestJS, streamed over SSE (`POST /chat/stream`).
  Tools: `search_products` (marketplace-wide, age/category/shop
  filters), `get_product`, `compare_products`, `add_to_cart`,
  `get_order_status`. Guardrails: catalog-only products, DB prices,
  confirmation before payment (checkout is a separate step).
- `locale` in the chat request selects the reply language; Arabic
  requests get Arabic replies with Arabic product titles.
- OpenRouter with free-model-first + cheap paid fallback; bilingual
  demo mock agent (keyword search) without a key. Free limits:
  20/min, 50/day → 1,000/day after one-time $10 credits.
- Seller listing assistant + dispute summaries: OpenRouter when
  keyed, deterministic templates in demo.
- Search: keyword scoring now; pgvector `embedding` column ready for
  semantic search with an embeddings provider.

## 6. Data model

users (roles buyer/seller/admin) · shops (seller, slug, EN/AR name and
tagline, brand color, rating, status) · categories (EN/AR name and
description, emoji, product count filled by the API) · products
(shop, category, EN/AR title/description, ageMin/ageMax, safetyBadge,
price, compare-at, stock, sold, rating, photo + gradient/emoji
fallback, shipping, attributes, tags, embedding) · carts/cart_items
(multi-seller) · orders + sub_orders per seller (commission, seller
earnings, payment method, COD details/fee, status flow) ·
order_items · reviews · wishlist · coupons (shop or platform) ·
disputes (AI summary) · payouts ledger · conversations/messages ·
platform_settings (commission, COD fee).

Drizzle schema: `apps/api/src/db/schema.ts`. Demo seed:
`apps/api/src/db/seed-data.ts` (users, shops, categories, orders,
reviews, coupons, dispute, payouts, wishlist) +
`apps/api/src/db/seed-toys.ts` (the 160 toy products). Age buckets and
overlap matching live in `packages/shared` (`AGE_BUCKETS`,
`matchesAgeBucket`); `GET /products?age=3-5` returns products whose
age range overlaps the bucket.

### Catalog sources caveat

Demo photos are hotlinked retailer/manufacturer images plus a few
free mock-data CDN photos, verified live when the catalog was baked
in. They are not licensed for commercial use and a host can move or
block them later — replace with seller-uploaded or licensed photos
before commercial launch. Product names are generic (no real toy
brands), seller brand attributes are invented, and safety badges are
demo data, not certifications.

## 7. Stack

Next.js PWA (Zustand + TanStack Query, Tailwind pastel theme) ·
NestJS API · Supabase PostgreSQL + pgvector (Drizzle) · Supabase Auth
(demo fallback) · OpenRouter · Paddle/Stripe/COD · Supabase Storage →
Cloudflare R2 (planned) · pnpm monorepo with shared types/Zod
(`@toymarket/shared`, `@toymarket/api`, `@toymarket/web`). Hosting:
Vercel (web, root `apps/web`), Render (API, service `toymarket-api`
via `render.yaml`), Supabase (DB). PWA first; Capacitor wrap later if
app stores matter.

Environment: Render gets `ALLOW_DEMO_AUTH`, `ALLOW_DEMO_PAY`,
`WEB_ORIGIN`, `OPENROUTER_API_KEY`, `DATABASE_URL`, `SUPABASE_URL`,
`SUPABASE_ANON_KEY` (plus optional `PADDLE_API_KEY`,
`STRIPE_SECRET_KEY`); Vercel gets `NEXT_PUBLIC_API_URL` (plus optional
Paddle/Stripe public keys). See DEPLOY.md for the full table.

## 8. Phases

- **Now (this build)**: full bilingual toys marketplace loop in demo
  mode — 160-toy catalog, age filtering, AI Gift Finder (EN/AR),
  multi-seller cart, 3 payment methods (COD live for physical toys,
  Paddle digital-only and Stripe env-gated), seller center, platform
  admin, commission + manual payouts.
- **Next**: Postgres write paths + RLS, Paddle/Stripe webhooks, image
  uploads (Supabase Storage/R2) to replace hotlinked demo photos,
  embeddings semantic search, email/push notifications, Q&A.
- **Later**: automatic payouts if a rail opens for Palestine, custom
  domains per shop, loyalty, Capacitor native wrap.

"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { discountPercent } from "@toymarket/shared";
import { ProductGrid } from "@/components/ProductCard";
import { ProductImage, Stars, inputCls, labelCls } from "@/components/ui";
import { formatMoney } from "@/lib/models/format";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { ageLabel, fmt, productDescription, productTitle, shopName, shopTagline } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import { useCart } from "@/stores/cart";

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { locale, t } = useLocale();
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const add = useCart((s) => s.add);
  const setDrawerOpen = useCart((s) => s.setDrawerOpen);
  const [quantity, setQuantity] = useState(1);
  const [personalization, setPersonalization] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: "", body: "" });

  const detail = useQuery({
    queryKey: queryKeys.product(slug),
    queryFn: () => catalogAdapter.product(slug),
  });

  const wishlist = useMutation({
    mutationFn: () => accountAdapter.addWishlist(token!, detail.data!.product.id),
    onSuccess: () => setNotice(t.common.savedWishlist),
    onError: (e) => setNotice(e instanceof Error ? e.message : t.common.couldNotSave),
  });
  const review = useMutation({
    mutationFn: () =>
      accountAdapter.createReview(token!, { productId: detail.data!.product.id, ...reviewForm }),
    onSuccess: () => {
      setNotice(t.product.reviewThanks);
      setReviewForm({ rating: 5, title: "", body: "" });
      queryClient.invalidateQueries({ queryKey: queryKeys.product(slug) });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.product.reviewError),
  });

  if (detail.isLoading) {
    return (
      <div className="py-4 sm:py-6" aria-busy="true" aria-label={t.product.loading}>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="skeleton aspect-square rounded-[32px] sm:aspect-[4/3]" />
          <div className="space-y-3">
            <div className="skeleton h-7 w-4/5 rounded" />
            <div className="skeleton h-4 w-1/2 rounded" />
            <div className="skeleton h-16 rounded-3xl" />
            <div className="skeleton h-12 rounded-full" />
            <div className="skeleton h-24 rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }
  if (detail.isError || !detail.data) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-bold text-plum-700">{t.product.notFound}</p>
        <p className="mt-1 font-medium text-plum-400">{t.product.notFoundBody}</p>
        <Link href="/" className="mt-4 inline-block font-bold text-blush-600 hover:underline">
          ← {t.product.backToMarket}
        </Link>
      </div>
    );
  }
  const { product, shop, reviews, related } = detail.data;
  const discount = discountPercent(product);
  const title = productTitle(product, locale);
  const buyNow = () => {
    add(product, personalization, quantity);
    setDrawerOpen(false);
    router.push("/checkout");
  };
  const toggleWishlist = () => (token ? wishlist.mutate() : router.push("/login"));

  return (
    <div className="pb-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom)+8.5rem)] pt-3 sm:py-6 md:pb-6">
      <nav className="mb-4 hidden text-sm font-medium text-plum-400 sm:block">
        <Link href="/" className="hover:text-blush-600">
          {t.common.home}
        </Link>{" "}
        /{" "}
        <Link href={`/category/${product.categorySlug}`} className="capitalize hover:text-blush-600">
          {product.categorySlug.replaceAll("-", " ")}
        </Link>{" "}
        / <span className="text-plum-700">{title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-5 [&>*]:min-w-0 sm:gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="relative">
            <ProductImage
              imageUrl={product.images[galleryIndex] ?? product.imageUrl}
              gradient={product.gradient}
              emoji={product.emoji}
              alt={title}
              className="aspect-[4/3] rounded-[32px] shadow-card"
              emojiClassName="text-[7.5rem] sm:text-[9rem]"
            />
            {discount && (
              <span className="absolute start-4 top-4 z-10 rounded-full bg-blush-400 px-3.5 py-1.5 text-sm font-bold text-white shadow-card">
                −{discount}%
              </span>
            )}
            <span className="absolute bottom-4 end-4 z-10 rounded-full bg-plum-600/85 px-3 py-1.5 text-xs font-bold text-white shadow-card">
              {ageLabel(t, product)}
            </span>
            <button
              onClick={toggleWishlist}
              aria-label={t.common.addToWishlist}
              className="absolute end-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg shadow-card ring-1 ring-cream-200 transition active:scale-90"
            >
              🤍
            </button>
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {product.images.slice(0, 8).map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setGalleryIndex(i)}
                  aria-label={fmt(t.product.viewPhoto, { n: i + 1 })}
                  className={`overflow-hidden rounded-2xl ring-2 transition ${
                    i === galleryIndex ? "ring-blush-400" : "opacity-70 ring-transparent"
                  }`}
                >
                  <img
                    src={src}
                    alt=""
                    loading="lazy"
                    className="aspect-square w-full bg-white object-contain p-1"
                  />
                </button>
              ))}
            </div>
          )}
          {!product.imageUrl && (
            <p className="mt-2 hidden text-xs font-medium text-plum-300 sm:block">{t.product.noPhotos}</p>
          )}
        </div>

        {/* Buy box */}
        <div>
          <h1 className="text-[22px] font-semibold leading-tight sm:text-3xl">{title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-plum-400">
            <Stars rating={product.rating} locale={locale} />
            <span>· {fmt(t.common.reviews, { count: product.reviewsCount.toLocaleString() })}</span>
            <span>· {fmt(t.common.sold, { count: product.soldCount.toLocaleString() })}</span>
            <span>
              · {product.stock > 0 ? fmt(t.common.inStock, { count: product.stock }) : t.common.outOfStock}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-display text-[32px] font-semibold leading-none text-blush-600">
              {formatMoney(product.priceCents)}
            </span>
            {product.compareAtCents && (
              <>
                <span className="text-lg font-semibold text-plum-300 line-through">
                  {formatMoney(product.compareAtCents)}
                </span>
                <span className="rounded-full bg-sage-50 px-2.5 py-1 text-xs font-bold text-sage-700">
                  {fmt(t.common.youSave, {
                    amount: formatMoney(product.compareAtCents - product.priceCents),
                  })}
                </span>
              </>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-sage-50 px-3 py-1.5 text-xs font-bold text-sage-700">
              🛡️{" "}
              {product.safetyBadge
                ? fmt(t.product.safetyTested, { badge: product.safetyBadge })
                : t.product.safeMaterials}
            </span>
            {!product.isDigital && product.freeShipping && (
              <span className="rounded-full bg-[#fdf0e3] px-3 py-1.5 text-xs font-bold text-[#c07a2e]">
                🚚 {t.product.freeDelivery}
              </span>
            )}
            {!product.isDigital && (
              <span className="rounded-full bg-blush-50 px-3 py-1.5 text-xs font-bold text-blush-700">
                💵 {t.common.cod}
              </span>
            )}
            {product.isDigital && (
              <span className="rounded-full bg-sage-50 px-3 py-1.5 text-xs font-bold text-sage-700">
                ⚡ {t.common.instantDownload}
              </span>
            )}
          </div>

          <ul className="mt-4 space-y-1.5 text-sm font-medium text-plum-500">
            <li>
              {product.isDigital
                ? `⚡ ${t.product.instantAfterPayment}`
                : `📦 ${fmt(t.common.deliveryIn, { days: product.deliveryDays })}`}
            </li>
            {!product.isDigital && (
              <li>
                {product.freeShipping
                  ? `🚚 ${t.common.freeShipping}`
                  : `🚚 ${fmt(t.product.shippingCost, { amount: formatMoney(product.shippingCents) })}`}{" "}
                · 💵 {t.common.codAvailable}
              </li>
            )}
            <li>🛡️ {t.product.buyerProtection}</li>
          </ul>

          {product.personalizationFields.length > 0 && (
            <div className="mt-5 space-y-3 rounded-3xl bg-white p-5 shadow-card">
              <p className="font-bold text-plum-700">✏️ {t.product.personalize}</p>
              {product.personalizationFields.map((field) => (
                <div key={field.key}>
                  <label className={labelCls}>
                    {field.label}
                    {field.required ? " *" : ""}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      className={inputCls}
                      rows={2}
                      maxLength={field.maxLength}
                      placeholder={field.placeholder}
                      value={personalization[field.key] ?? ""}
                      onChange={(e) =>
                        setPersonalization({ ...personalization, [field.key]: e.target.value })
                      }
                    />
                  ) : field.type === "color" ? (
                    <input
                      type="color"
                      className="h-12 w-24 cursor-pointer rounded-2xl border border-blush-100 sm:h-10 sm:w-20"
                      value={personalization[field.key] ?? "#e88ca0"}
                      onChange={(e) =>
                        setPersonalization({ ...personalization, [field.key]: e.target.value })
                      }
                    />
                  ) : field.type === "select" ? (
                    <select
                      className={inputCls}
                      value={personalization[field.key] ?? ""}
                      onChange={(e) =>
                        setPersonalization({ ...personalization, [field.key]: e.target.value })
                      }
                    >
                      <option value="">{t.common.choose}</option>
                      {(field.options ?? []).map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      className={inputCls}
                      maxLength={field.maxLength}
                      placeholder={field.placeholder}
                      value={personalization[field.key] ?? ""}
                      onChange={(e) =>
                        setPersonalization({ ...personalization, [field.key]: e.target.value })
                      }
                    />
                  )}
                </div>
              ))}
              <p className="text-xs font-medium text-plum-400">{t.product.personalizeNote}</p>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-2">
              <span className="text-sm font-bold text-plum-600">{t.common.quantity}</span>
              <button
                aria-label={t.common.decreaseQty}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg font-bold text-plum-600 shadow-soft transition active:scale-95"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                −
              </button>
              <span className="w-8 text-center font-bold">{quantity}</span>
              <button
                aria-label={t.common.increaseQty}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg font-bold text-plum-600 shadow-soft transition active:scale-95"
                onClick={() => setQuantity(quantity + 1)}
              >
                +
              </button>
            </span>
            <button
              onClick={() => add(product, personalization, quantity)}
              className="hidden min-h-[52px] flex-1 whitespace-nowrap rounded-full bg-blush-50 px-4 font-bold text-blush-700 ring-1 ring-blush-200 transition hover:bg-blush-100 md:block"
            >
              {t.common.addToCart}
            </button>
            <button
              onClick={buyNow}
              className="hidden min-h-[52px] flex-1 whitespace-nowrap rounded-full bg-blush-400 px-4 text-[15px] font-bold text-white shadow-soft transition hover:bg-blush-500 md:block"
            >
              {product.isDigital ? t.common.buyNow : t.common.buyNowCod}
            </button>
          </div>
          {notice && (
            <p className="mt-3 rounded-2xl bg-sage-50 px-4 py-2.5 text-sm font-semibold text-sage-900">
              {notice}
            </p>
          )}

          {/* Seller card */}
          <div className="mt-6 flex items-center gap-4 rounded-3xl bg-white p-5 shadow-card">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-display text-2xl font-semibold text-white"
              style={{ backgroundColor: shop.brandColor }}
            >
              {shopName(shop, locale).charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-plum-700">{shopName(shop, locale)}</p>
              <Stars rating={shop.rating} count={shop.reviewsCount} locale={locale} />
              <p className="truncate text-xs font-medium text-plum-400">
                {fmt(t.product.sellerSales, { count: shop.salesCount.toLocaleString() })} ·{" "}
                {shopTagline(shop, locale)}
              </p>
            </div>
            <Link
              href={`/shop/${shop.slug}`}
              className="shrink-0 rounded-full px-4 py-2.5 text-sm font-bold text-blush-600 ring-1 ring-blush-200 transition hover:bg-blush-50"
            >
              {t.common.visitShop}
            </Link>
          </div>
        </div>
      </div>

      {/* Description + attributes */}
      <section className="mt-8 grid grid-cols-1 gap-5 [&>*]:min-w-0 lg:grid-cols-3">
        <div className="rounded-3xl bg-white p-6 shadow-card lg:col-span-2">
          <h2 className="mb-2 text-lg font-semibold">{t.product.description}</h2>
          <p className="font-medium leading-relaxed text-plum-500">{productDescription(product, locale)}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {product.tags.map((tag) => (
              <Link
                key={tag}
                href={`/search?q=${encodeURIComponent(tag)}`}
                className="rounded-full bg-cream px-2.5 py-1 text-xs font-semibold text-plum-500 transition hover:bg-blush-50 hover:text-blush-600"
              >
                #{tag}
              </Link>
            ))}
          </div>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-card">
          <h2 className="mb-2 text-lg font-semibold">{t.product.specifications}</h2>
          <dl className="space-y-1.5 text-sm font-medium">
            <div className="flex justify-between gap-4">
              <dt className="text-plum-400">{t.product.ageRange}</dt>
              <dd className="font-bold text-plum-700">{ageLabel(t, product)}</dd>
            </div>
            {product.safetyBadge && (
              <div className="flex justify-between gap-4">
                <dt className="text-plum-400">{t.product.safety}</dt>
                <dd className="font-bold text-plum-700">{product.safetyBadge}</dd>
              </div>
            )}
            {Object.entries(product.attributes).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-plum-400">{k}</dt>
                <dd className="font-bold text-plum-700">{v}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4">
              <dt className="text-plum-400">{t.product.type}</dt>
              <dd className="font-bold text-plum-700">
                {product.isDigital ? t.product.digitalDownload : t.product.physicalProduct}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-plum-400">{t.product.payment}</dt>
              <dd className="font-bold text-plum-700">
                {product.isDigital ? t.product.paymentDigital : t.product.paymentPhysical}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Reviews + Q&A */}
      <section className="mt-5 grid grid-cols-1 gap-5 [&>*]:min-w-0 lg:grid-cols-3">
        <div className="rounded-3xl bg-white p-6 shadow-card lg:col-span-2">
          <h2 className="mb-3 text-lg font-semibold">{t.product.reviewsTitle}</h2>
          {reviews.length === 0 && <p className="text-sm font-medium text-plum-400">{t.product.noReviews}</p>}
          <ul className="space-y-4">
            {reviews.map((r) => (
              <li key={r.id} className="border-b border-cream-200 pb-4 last:border-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-plum-700">{r.authorName}</span>
                  <Stars rating={r.rating} locale={locale} />
                  {r.verified && (
                    <span className="rounded-full bg-sage-100 px-2 py-0.5 text-xs font-bold text-sage-700">
                      {t.common.verifiedPurchase}
                    </span>
                  )}
                </div>
                <p className="mt-1 font-semibold text-plum-700">{r.title}</p>
                <p className="text-sm font-medium text-plum-500">{r.body}</p>
              </li>
            ))}
          </ul>
          {user ? (
            <form
              className="mt-5 space-y-3 rounded-3xl bg-cream p-5"
              onSubmit={(e) => {
                e.preventDefault();
                review.mutate();
              }}
            >
              <p className="font-bold text-plum-700">{t.product.writeReview}</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setReviewForm({ ...reviewForm, rating: n })}
                    className={`flex h-11 w-11 items-center justify-center text-2xl ${
                      n <= reviewForm.rating ? "text-amber-500" : "text-plum-300"
                    }`}
                    aria-label={fmt(t.product.stars, { n })}
                  >
                    ★
                  </button>
                ))}
              </div>
              <input
                className={inputCls}
                placeholder={t.product.reviewTitle}
                required
                value={reviewForm.title}
                onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
              />
              <textarea
                className={inputCls}
                rows={3}
                placeholder={t.product.reviewBody}
                required
                value={reviewForm.body}
                onChange={(e) => setReviewForm({ ...reviewForm, body: e.target.value })}
              />
              <button
                disabled={review.isPending}
                className="rounded-full bg-blush-400 px-5 py-2.5 font-bold text-white shadow-soft transition hover:bg-blush-500 disabled:opacity-50"
              >
                {t.product.postReview}
              </button>
            </form>
          ) : (
            <p className="mt-4 text-sm font-medium text-plum-400">
              <Link href="/login" className="font-bold text-blush-600 hover:underline">
                {t.common.login}
              </Link>{" "}
              {t.product.loginToReview}
            </p>
          )}
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-card">
          <h2 className="mb-2 text-lg font-semibold">{t.product.qaTitle}</h2>
          <p className="text-sm font-medium text-plum-500">
            <span className="font-bold text-plum-700">Q:</span> {t.product.qaQ}
          </p>
          <p className="mt-1 text-sm font-medium text-plum-500">
            <span className="font-bold text-plum-700">A:</span>{" "}
            {product.isDigital ? t.product.qaADigital : t.product.qaAPhysical}
          </p>
          <p className="mt-3 text-sm font-medium text-plum-400">{t.product.qaNote}</p>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-8 sm:mt-10">
          <h2 className="mb-3 text-xl font-semibold">{t.product.related}</h2>
          <ProductGrid products={related} />
        </section>
      )}

      {/* Sticky buy bar (mobile): floats above the bottom tab bar. */}
      <div
        className="fixed inset-x-4 z-40 rounded-[28px] bg-white/95 p-2.5 shadow-nav ring-1 ring-cream-200 backdrop-blur md:hidden"
        style={{ bottom: "calc(var(--bottom-nav-h) + env(safe-area-inset-bottom) + 1.75rem)" }}
      >
        <div className="mx-auto flex max-w-md items-center gap-2">
          <button
            onClick={toggleWishlist}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-cream text-lg transition active:scale-95"
            aria-label={t.common.addToWishlist}
          >
            🤍
          </button>
          <button
            onClick={() => add(product, personalization, quantity)}
            className="min-h-[52px] flex-1 whitespace-nowrap rounded-full bg-blush-50 px-2 text-[15px] font-bold text-blush-700 ring-1 ring-blush-200 transition active:scale-[0.98]"
          >
            {t.common.addToCart}
          </button>
          <button
            onClick={buyNow}
            className="min-h-[52px] flex-[1.3] whitespace-nowrap rounded-full bg-blush-400 px-2 text-[15px] font-bold text-white shadow-soft transition active:scale-[0.98]"
          >
            {product.isDigital
              ? `${t.common.buyNow} · ${formatMoney(product.priceCents * quantity)}`
              : t.common.buyNowCod}
          </button>
        </div>
      </div>
    </div>
  );
}

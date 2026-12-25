"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { discountPercent, type Product } from "@toymarket/shared";
import { formatMoney } from "@/lib/models/format";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { ageLabel, fmt, productShopName, productTitle } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { useAuth } from "@/stores/auth";
import { AddToCartButton } from "./AddToCartButton";
import { ProductImage, Stars } from "./ui";

function WishlistHeart({ productId }: { productId: string }) {
  const router = useRouter();
  const token = useAuth((s) => s.token);
  const { t } = useLocale();
  const [saved, setSaved] = useState(false);
  return (
    <button
      type="button"
      aria-label={t.common.addToWishlist}
      aria-pressed={saved}
      onClick={async (e) => {
        e.preventDefault();
        if (!token) {
          router.push("/login");
          return;
        }
        try {
          if (saved) await accountAdapter.removeWishlist(token, productId);
          else await accountAdapter.addWishlist(token, productId);
          setSaved(!saved);
        } catch {
          /* keep state */
        }
      }}
      className={`absolute end-2 top-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-card ring-1 ring-cream-200 transition active:scale-90 ${
        saved ? "text-blush-500" : "text-plum-300"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6 3.5 6.9 5.6 5 8 5c1.6 0 3.1.8 4 2.1C12.9 5.8 14.4 5 16 5c2.4 0 4.5 1.9 4.5 4.6 0 3.7-3.5 6.9-8.5 10.9z" />
      </svg>
    </button>
  );
}

/**
 * Toy card per the approved design: rounded-3xl, soft shadow, discount
 * pill, age badge, wishlist heart, seller + COD/free-ship badges.
 */
export function ProductCard({ product }: { product: Product }) {
  const { locale, t } = useLocale();
  const discount = discountPercent(product);
  const title = productTitle(product, locale);
  return (
    <article className="flex h-full flex-col rounded-[28px] bg-white p-3 shadow-card transition hover:shadow-lift">
      <div className="relative">
        <Link href={`/product/${product.slug}`} className="block" aria-label={title}>
          <ProductImage
            imageUrl={product.imageUrl}
            gradient={product.gradient}
            emoji={product.emoji}
            alt={title}
            className="aspect-[4/3] rounded-[22px]"
            emojiClassName="text-5xl sm:text-6xl"
          />
        </Link>
        {discount && (
          <span className="absolute start-2.5 top-2.5 z-10 rounded-full bg-blush-400 px-2.5 py-1 text-xs font-bold text-white shadow-soft">
            −{discount}%
          </span>
        )}
        <span className="absolute bottom-2.5 end-2.5 z-10 rounded-full bg-plum-600/85 px-2.5 py-1 text-[11.5px] font-bold text-white shadow-soft">
          {ageLabel(t, product)}
        </span>
        <WishlistHeart productId={product.id} />
      </div>
      <div className="flex flex-1 flex-col gap-1 px-1 pb-1 pt-3">
        <Link
          href={`/product/${product.slug}`}
          className="line-clamp-2 min-h-[2.5em] text-sm font-bold leading-snug text-plum-700 hover:text-blush-600"
        >
          {title}
        </Link>
        <div className="flex flex-wrap items-center gap-x-1.5">
          <Stars rating={product.rating} locale={locale} />
          <span className="text-[11px] font-semibold text-plum-300 sm:text-xs">
            · {fmt(t.common.sold, { count: product.soldCount.toLocaleString() })}
          </span>
        </div>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span className="font-display text-lg font-semibold text-blush-600">
            {formatMoney(product.priceCents)}
          </span>
          {product.compareAtCents && (
            <span className="text-[13px] font-semibold text-plum-300 line-through">
              {formatMoney(product.compareAtCents)}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-semibold text-plum-400">
          <Link href={`/shop/${product.shopSlug}`} className="hover:text-blush-600">
            {productShopName(product, locale)}
          </Link>
          {product.isDigital ? (
            <span className="rounded-full bg-sage-50 px-2 py-0.5 text-[10.5px] font-bold text-sage-700">
              ⚡ {t.common.instant}
            </span>
          ) : (
            <>
              <span className="rounded-full bg-sage-50 px-2 py-0.5 text-[10.5px] font-bold text-sage-700">
                {t.common.cod}
              </span>
              {product.freeShipping && (
                <span className="rounded-full bg-[#fdf0e3] px-2 py-0.5 text-[10.5px] font-bold text-[#c07a2e]">
                  {t.common.freeShip}
                </span>
              )}
            </>
          )}
          {product.safetyBadge && (
            <span className="rounded-full bg-blush-50 px-2 py-0.5 text-[10.5px] font-bold text-blush-700">
              🛡️ {product.safetyBadge}
            </span>
          )}
        </div>
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  const { t } = useLocale();
  if (!products.length) {
    return <p className="py-10 text-center font-semibold text-plum-400">{t.home.noProducts}</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

/**
 * Sweet-deals rail: horizontal snap-scroll cards on mobile (bleeding to
 * the 24px gutters), regular grid from md up.
 */
export function ProductRow({ products }: { products: Product[] }) {
  const { t } = useLocale();
  if (!products.length) {
    return <p className="py-10 text-center font-semibold text-plum-400">{t.home.noDeals}</p>;
  }
  return (
    <div className="no-scrollbar -mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-6 px-6 pb-2 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 xl:grid-cols-5">
      {products.map((p) => (
        <div key={p.id} className="w-[46%] max-w-[190px] shrink-0 snap-start md:w-auto md:max-w-none">
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  );
}

/** Placeholder cards while a product grid loads — keeps layout stable. */
export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-[28px] bg-white p-3 shadow-card">
          <div className="skeleton aspect-[4/3] rounded-[22px]" />
          <div className="space-y-2 p-2">
            <div className="skeleton h-3.5 rounded" />
            <div className="skeleton h-3.5 w-2/3 rounded" />
            <div className="skeleton h-5 w-1/2 rounded" />
            <div className="skeleton h-10 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

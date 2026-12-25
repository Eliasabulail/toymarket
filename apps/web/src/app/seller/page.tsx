"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { ProductImage, StatusBadge } from "@/components/ui";
import { formatDate, formatMoney } from "@/lib/models/format";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { fmt, productTitle } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function SellerDashboard() {
  const { locale, t } = useLocale();
  const token = useAuth((s) => s.token);
  const stats = useQuery({
    queryKey: queryKeys.sellerDashboard(token),
    queryFn: () => sellerAdapter.sellerDashboard(token!),
    enabled: Boolean(token),
  });
  if (stats.isLoading)
    return <p className="py-10 text-center font-semibold text-plum-400">{t.common.loading}</p>;
  if (stats.isError || !stats.data) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-card">
        <p className="font-bold text-plum-700">{t.seller.noShopYet}</p>
        <Link
          href="/sell"
          className="mt-3 inline-block rounded-full bg-blush-400 px-5 py-2.5 font-bold text-white shadow-soft transition hover:bg-blush-500"
        >
          {t.sell.createTitle}
        </Link>
      </div>
    );
  }
  const s = stats.data;
  const cards = [
    { label: t.seller.salesAfterDiscounts, value: formatMoney(s.salesCents), icon: "🧾" },
    {
      label: fmt(t.seller.earningsAfterCommission, { rate: Math.round(s.commissionRate * 100) }),
      value: formatMoney(s.earningsCents),
      icon: "💰",
    },
    { label: t.seller.platformCommission, value: formatMoney(s.commissionCents), icon: "🏛️" },
    { label: t.seller.ordersToHandle, value: String(s.pendingOrders), icon: "📦" },
    { label: t.seller.productsListed, value: String(s.productsCount), icon: "🧸" },
    { label: t.seller.shopRating, value: s.shop.rating ? `${s.shop.rating}★` : "—", icon: "⭐" },
  ];
  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
            <p className="text-xl sm:text-2xl">{c.icon}</p>
            <p className="mt-1 truncate text-xl font-bold sm:text-2xl">{c.value}</p>
            <p className="text-xs text-plum-400 sm:text-sm">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        <section className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">{t.seller.recentOrders}</h2>
            <Link href="/seller/orders" className="text-sm font-bold text-blush-600 hover:underline">
              {t.seller.manage}{" "}
              <span aria-hidden className="inline-block rtl:-scale-x-100">
                →
              </span>
            </Link>
          </div>
          {s.recentSubOrders.length === 0 && (
            <p className="text-sm font-medium text-plum-400">{t.seller.noOrders}</p>
          )}
          <ul className="space-y-3">
            {s.recentSubOrders.map((sub) => (
              <li
                key={sub.id}
                className="flex items-center justify-between gap-3 border-b border-cream-200 pb-3 last:border-0"
              >
                <div className="min-w-0">
                  <p className="line-clamp-1 text-sm font-medium">
                    {sub.items.map((i) => `${i.emoji} ${productTitle(i, locale)} ×${i.quantity}`).join(", ")}
                  </p>
                  <p className="text-xs text-plum-400">
                    {sub.paymentMethod === "cod"
                      ? `💵 ${t.common.cod}`
                      : sub.paymentMethod === "paddle"
                        ? "💳 Paddle"
                        : "💳 Stripe"}{" "}
                    · {formatDate(sub.createdAt)}
                  </p>
                </div>
                <div className="shrink-0 text-end">
                  <p className="font-bold">{formatMoney(sub.sellerEarningsCents)}</p>
                  <StatusBadge status={sub.status} locale={locale} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">{t.seller.topProducts}</h2>
            <Link href="/seller/products/new" className="text-sm font-bold text-blush-600 hover:underline">
              + {t.seller.addProduct}
            </Link>
          </div>
          {s.topProducts.length === 0 && (
            <p className="text-sm font-medium text-plum-400">{t.seller.noProductsBody}</p>
          )}
          <ul className="space-y-3">
            {s.topProducts.map((p) => (
              <li key={p.id} className="flex items-center gap-3 border-b border-cream-200 pb-3 last:border-0">
                <ProductImage
                  imageUrl={p.imageUrl}
                  gradient={p.gradient}
                  emoji={p.emoji}
                  alt={productTitle(p, locale)}
                  className="h-11 w-11 shrink-0 rounded-2xl"
                  emojiClassName="text-2xl"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-bold text-plum-700">{productTitle(p, locale)}</p>
                  <p className="text-xs text-plum-400">
                    {fmt(t.common.sold, { count: p.soldCount.toLocaleString() })} ·{" "}
                    {fmt(t.common.inStock, { count: p.stock })}
                  </p>
                </div>
                <p className="font-bold">{formatMoney(p.priceCents)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-3xl bg-blush-50 p-4 text-sm font-semibold text-blush-700">
            🤖 {t.seller.aiTip}
          </div>
        </section>
      </div>
    </div>
  );
}

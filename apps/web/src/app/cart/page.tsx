"use client";

import Link from "next/link";
import { formatPrice } from "@toymarket/shared";
import { EmptyState, ProductImage } from "@/components/ui";
import { fmt, productTitle } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { useShallow } from "zustand/react/shallow";
import { useCart } from "@/stores/cart";

export default function CartPage() {
  const { locale, t } = useLocale();
  const { groups, totalCents, remove, setQuantity, count, hasDigital, hasPhysical } = useCart(
    useShallow((s) => ({
      items: s.items,
      groups: s.groups,
      totalCents: s.totalCents,
      remove: s.remove,
      setQuantity: s.setQuantity,
      count: s.count,
      hasDigital: s.hasDigital,
      hasPhysical: s.hasPhysical,
    })),
  );
  const cartGroups = groups();

  if (cartGroups.length === 0) {
    return (
      <div className="py-10">
        <EmptyState emoji="🧺" title={t.cart.emptyTitle}>
          <p>{t.cart.emptyBody}</p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/"
              className="rounded-full bg-blush-400 px-5 py-2.5 font-bold text-white shadow-soft transition hover:bg-blush-500"
            >
              {t.cart.startShopping}
            </Link>
            <Link
              href="/chat"
              className="rounded-full bg-sage-300 px-5 py-2.5 font-bold text-sage-900 shadow-soft transition hover:bg-sage-200"
            >
              ✨ {t.common.giftFinder}
            </Link>
          </div>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="pb-44 pt-4 sm:py-6 md:pb-6">
      <h1 className="text-xl font-semibold sm:text-3xl">🧺 {t.cart.title} ({count()})</h1>
      <p className="mt-1 font-medium text-plum-400">{t.cart.groupedNote}</p>

      <div className="mt-4 grid gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4 sm:space-y-6">
          {cartGroups.map((group) => (
            <section
              key={group.shopId}
              className="rounded-3xl bg-white p-5 shadow-card sm:p-6"
            >
              <p className="mb-3 font-bold">
                🏪{" "}
                <Link href={`/shop/${group.shopSlug}`} className="hover:underline">
                  {group.shopName}
                </Link>
                <span className="ms-2 text-sm font-normal text-plum-400">
                  {fmt(t.cart.subtotalLine, { amount: formatPrice(group.subtotalCents) })}
                </span>
              </p>
              <ul className="space-y-4">
                {group.items.map((item) => (
                  <li key={item.id} className="flex gap-3 sm:gap-4">
                    <ProductImage
                      imageUrl={item.imageUrl}
                      gradient={item.gradient}
                      emoji={item.emoji}
                      alt={productTitle(item, locale)}
                      className="h-[72px] w-[72px] shrink-0 rounded-2xl sm:h-20 sm:w-20"
                      emojiClassName="text-4xl"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/product/${item.slug}`}
                        className="line-clamp-2 font-bold text-plum-700 hover:text-blush-600"
                      >
                        {productTitle(item, locale)}
                      </Link>
                      {Object.entries(item.personalization)
                        .filter(([, v]) => v)
                        .map(([k, v]) => (
                          <p key={k} className="text-xs text-plum-400 capitalize">
                            {k}: {v}
                          </p>
                        ))}
                      <p className="text-xs font-medium text-sage-700">
                        {item.isDigital
                          ? `⚡ ${t.cart.instantDownload} (Paddle/Stripe)`
                          : `📦 ${t.cart.physicalCod}` }
                      </p>
                      <div className="mt-2 flex items-center gap-3">
                        <span className="font-bold text-blush-600">
                          {formatPrice(item.priceCents * item.quantity)}
                        </span>
                        <span className="flex items-center gap-1.5 text-sm">
                          <button
                            aria-label={t.common.decreaseQty}
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-base font-bold text-plum-600 shadow-soft active:scale-95"
                            onClick={() => setQuantity(item.id, item.quantity - 1)}
                          >
                            −
                          </button>
                          <span className="min-w-[20px] text-center font-semibold">{item.quantity}</span>
                          <button
                            aria-label={t.common.increaseQty}
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-base font-bold text-plum-600 shadow-soft active:scale-95"
                            onClick={() => setQuantity(item.id, item.quantity + 1)}
                          >
                            +
                          </button>
                        </span>
                        <button
                          className="flex min-h-[44px] items-center px-1 text-sm text-red-600 hover:underline"
                          onClick={() => remove(item.id)}
                        >
                          {t.common.remove}
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <aside className="hidden h-fit rounded-3xl bg-white p-6 shadow-card md:block lg:sticky lg:top-40">
          <h2 className="font-semibold">{t.checkout.orderSummary}</h2>
          <dl className="mt-3 space-y-2 text-sm">
            {cartGroups.map((g) => (
              <div key={g.shopId} className="flex justify-between">
                <dt className="text-plum-400">{g.shopName}</dt>
                <dd className="font-medium">{formatPrice(g.subtotalCents)}</dd>
              </div>
            ))}
            <div className="flex justify-between border-t pt-2 text-base font-bold">
              <dt>{t.common.subtotal}</dt>
              <dd>{formatPrice(totalCents())}</dd>
            </div>
          </dl>
<p className="mt-2 text-xs font-medium text-plum-400">{t.cart.summaryNote}</p>
          {hasDigital() && hasPhysical() && (
            <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
              {t.cart.mixedNote}
            </p>
          )}
          <Link
            href="/checkout"
            className="mt-4 block rounded-full bg-blush-400 py-3 text-center font-bold text-white shadow-soft transition hover:bg-blush-500"
          >
            {t.cart.goCheckout}
          </Link>
          <Link
            href="/"
            className="mt-2 block rounded-xl py-2.5 text-center text-sm font-semibold ring-1 ring-blush-100 hover:bg-cream"
          >
            {t.checkout.continueShopping}
          </Link>
        </aside>
      </div>

      {hasDigital() && hasPhysical() && (
        <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-800 md:hidden">
          {t.cart.mixedNote}
        </p>
      )}

      {/* Sticky summary + checkout bar (mobile), above the bottom tab bar. */}
      <div
        className="fixed inset-x-5 z-40 rounded-[28px] bg-white/95 px-5 py-3 shadow-nav backdrop-blur md:hidden"
        style={{ bottom: "calc(var(--bottom-nav-h) + env(safe-area-inset-bottom) + 1.75rem)" }}
      >
        <p className="mx-auto mb-1.5 max-w-md text-[11px] text-plum-400">
          {t.cart.summaryNote}
        </p>
        <div className="mx-auto flex max-w-md items-center gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wide text-plum-400">{t.common.subtotal}</p>
            <p className="truncate text-lg font-bold leading-tight">{formatPrice(totalCents())}</p>
          </div>
          <Link
            href="/checkout"
            className="flex min-h-[52px] flex-1 items-center justify-center rounded-full bg-blush-400 font-bold text-white shadow-soft transition active:scale-[0.98]"
          >
            {t.common.checkout} ({count()})
          </Link>
        </div>
      </div>
    </div>
  );
}

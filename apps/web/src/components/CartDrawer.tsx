"use client";

import Link from "next/link";

import { useShallow } from "zustand/react/shallow";
import { formatMoney } from "@/lib/models/format";
import { fmt, productTitle } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { useCart } from "@/stores/cart";
import { ProductImage } from "./ui";

export function CartDrawer() {
  const { locale, t } = useLocale();
  const { drawerOpen, setDrawerOpen, groups, totalCents, remove, setQuantity, count } = useCart(
    useShallow((s) => ({
      items: s.items,
      drawerOpen: s.drawerOpen,
      setDrawerOpen: s.setDrawerOpen,
      groups: s.groups,
      totalCents: s.totalCents,
      remove: s.remove,
      setQuantity: s.setQuantity,
      count: s.count,
    })),
  );
  if (!drawerOpen) return null;
  const cartGroups = groups();
  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-plum-900/40 sm:block"
      onClick={() => setDrawerOpen(false)}
    >
      <aside
        className="flex max-h-[92dvh] w-full flex-col rounded-t-[32px] bg-cream shadow-2xl sm:absolute sm:end-0 sm:top-0 sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="text-lg font-semibold">
            🧺 {t.cart.title} ({count()})
          </h2>
          <button
            onClick={() => setDrawerOpen(false)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-xl hover:bg-cream-200"
            aria-label={t.cart.closeCart}
          >
            ×
          </button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {cartGroups.length === 0 && (
            <p className="py-10 text-center font-medium text-plum-400">{t.cart.empty}</p>
          )}
          {cartGroups.map((group) => (
            <section key={group.shopId}>
              <p className="mb-2 text-sm font-bold">
                🏪 {group.shopName}
                <span className="ms-2 font-normal text-plum-400">
                  {fmt(t.cart.subtotalLine, { amount: formatMoney(group.subtotalCents) })}
                </span>
              </p>
              <ul className="space-y-3">
                {group.items.map((item) => (
                  <li key={item.id} className="flex gap-3 rounded-3xl bg-cream p-3">
                    <ProductImage
                      imageUrl={item.imageUrl}
                      gradient={item.gradient}
                      emoji={item.emoji}
                      alt={productTitle(item, locale)}
                      className="h-16 w-16 shrink-0 rounded-2xl"
                      emojiClassName="text-3xl"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-bold text-plum-700">
                        {productTitle(item, locale)}
                      </p>
                      {Object.entries(item.personalization)
                        .filter(([, v]) => v)
                        .map(([k, v]) => (
                          <p key={k} className="text-xs text-plum-400 capitalize">
                            {k}: {v}
                          </p>
                        ))}
                      <p className="text-xs text-sage-700">
                        {item.isDigital ? `⚡ ${t.cart.instantDownload}` : `💵 ${t.cart.codAvailable}`}
                      </p>
                      <div className="mt-1.5 flex items-center gap-3">
                        <span className="font-bold text-blush-600">
                          {formatMoney(item.priceCents * item.quantity)}
                        </span>
                        <span className="flex items-center gap-1 text-sm">
                          <button
                            aria-label={t.common.decreaseQty}
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-soft active:scale-95"
                            onClick={() => setQuantity(item.id, item.quantity - 1)}
                          >
                            −
                          </button>
                          <span className="min-w-[20px] text-center font-semibold">{item.quantity}</span>
                          <button
                            aria-label={t.common.increaseQty}
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-soft active:scale-95"
                            onClick={() => setQuantity(item.id, item.quantity + 1)}
                          >
                            +
                          </button>
                        </span>
                        <button
                          className="flex min-h-[44px] items-center px-1 text-xs text-red-600 hover:underline"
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
        {cartGroups.length > 0 && (
          <div
            className="border-t px-5 pt-4"
            style={{ paddingBottom: "calc(1rem + env(safe-area-inset-bottom))" }}
          >
            <div className="mb-3 flex justify-between font-bold">
              <span>{t.cart.totalBefore}</span>
              <span>{formatMoney(totalCents())}</span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setDrawerOpen(false)}
              className="flex min-h-[52px] items-center justify-center rounded-full bg-blush-400 font-bold text-white shadow-soft transition hover:bg-blush-500"
            >
              {t.common.checkout}
            </Link>
            <p className="mt-2 text-center text-xs font-medium text-plum-400">{t.cart.checkoutNote}</p>
          </div>
        )}
      </aside>
    </div>
  );
}

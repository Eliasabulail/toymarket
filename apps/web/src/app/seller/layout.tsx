"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { RequireLogin, StatusBadge } from "@/components/ui";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { shopName } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function SellerLayout({ children }: { children: ReactNode }) {
  const { locale, t } = useLocale();
  const TABS = [
    { href: "/seller", label: `📊 ${t.seller.dashboard}` },
    { href: "/seller/products", label: `🧸 ${t.seller.products}` },
    { href: "/seller/orders", label: `📦 ${t.seller.orders}` },
    { href: "/seller/promotions", label: `🎟️ ${t.seller.promotions}` },
    { href: "/seller/earnings", label: `💰 ${t.seller.earningsPayouts}` },
    { href: "/seller/settings", label: `⚙️ ${t.seller.settings}` },
  ];
  const pathname = usePathname();
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const shop = useQuery({
    queryKey: queryKeys.myShop(token),
    queryFn: () => sellerAdapter.myShop(token!),
    enabled: Boolean(token && user?.roles.includes("seller")),
    retry: false,
  });

  if (!user) {
    return (
      <div className="py-6">
        <RequireLogin what={t.seller.openSellerCenter} locale={locale} />
      </div>
    );
  }
  if (!user.roles.includes("seller")) {
    return (
      <div className="py-10 text-center">
        <p className="text-lg font-bold text-plum-700">{t.seller.notSeller}</p>
        <p className="mt-1 font-medium text-plum-400">{t.seller.notSellerBody}</p>
        <Link
          href="/sell"
          className="mt-4 inline-block rounded-full bg-blush-400 px-5 py-2.5 font-bold text-white shadow-soft transition hover:bg-blush-500"
        >
          {t.common.openShop}
        </Link>
      </div>
    );
  }

  return (
    <div className="py-4 sm:py-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h1 className="text-xl font-semibold sm:text-3xl">🏪 {t.seller.title}</h1>
        {shop.data && (
          <>
            <span className="font-bold text-plum-500">{shopName(shop.data, locale)}</span>
            <StatusBadge status={shop.data.status} locale={locale} />
            <Link
              href={`/shop/${shop.data.slug}`}
              className="text-sm font-bold text-blush-600 hover:underline"
            >
              {t.seller.viewPublicShop}{" "}
              <span aria-hidden className="inline-block rtl:-scale-x-100">
                →
              </span>
            </Link>
          </>
        )}
      </div>
      {shop.data?.status === "pending" && (
        <p className="mt-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
          ⏳ {t.seller.pendingApproval}
        </p>
      )}
      {shop.data?.status === "suspended" && (
        <p className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          🚫 {t.seller.suspendedNote}
        </p>
      )}
      <nav
        className="no-scrollbar -mx-6 mt-4 flex snap-x gap-2 overflow-x-auto scroll-px-6 px-6 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        aria-label={t.seller.title}
      >
        {TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-4 text-sm font-semibold ring-1 sm:min-h-0 sm:py-2 ${
              pathname === tab.href
                ? "bg-blush-400 text-white shadow-soft ring-blush-400"
                : "bg-white text-plum-600 shadow-soft ring-blush-100 hover:text-blush-600"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      <div className="mt-4 sm:mt-6">{children}</div>
    </div>
  );
}

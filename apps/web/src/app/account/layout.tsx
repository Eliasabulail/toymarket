"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { RequireLogin } from "@/components/ui";
import { useLocale } from "@/lib/locale";
import { useAuth } from "@/stores/auth";

export default function AccountLayout({ children }: { children: ReactNode }) {
  const { locale, t } = useLocale();
  const TABS = [
    { href: "/account/orders", label: `📦 ${t.account.orders}` },
    { href: "/account/wishlist", label: `❤️ ${t.account.wishlist}` },
    { href: "/account/reviews", label: `⭐ ${t.account.reviews}` },
    { href: "/account/disputes", label: `⚖️ ${t.account.disputes}` },
  ];
  const pathname = usePathname();
  const user = useAuth((s) => s.user);
  return (
    <div className="py-4 sm:py-6">
      <h1 className="text-xl font-semibold sm:text-3xl">{t.account.title}</h1>
      {user && (
        <p className="mt-1 text-plum-400">
          {user.displayName} · {user.email} · {user.roles.join(", ")}
        </p>
      )}
      <nav
        className="no-scrollbar -mx-6 mt-4 flex snap-x gap-2 overflow-x-auto scroll-px-6 px-6 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        aria-label={t.account.title}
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
        {user?.roles.includes("seller") && (
          <Link
            href="/seller"
            className="flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full bg-sage-300 px-4 text-sm font-bold text-sage-900 shadow-soft transition hover:bg-sage-200 sm:min-h-0 sm:py-2"
          >
            🏪 {t.common.sellerCenter}
          </Link>
        )}
      </nav>
      <div className="mt-4 sm:mt-6">{user ? children : <RequireLogin what={t.account.seeAccount} locale={locale} />}</div>
    </div>
  );
}

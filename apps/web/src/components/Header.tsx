"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { categoryName, fmt } from "@/lib/i18n";
import { LanguageToggle, useLocale } from "@/lib/locale";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useMounted } from "@/lib/use-mounted";
import { useAuth } from "@/stores/auth";
import { useCart } from "@/stores/cart";
import { Mascot, SparkleIcon } from "./Mascot";

function Logo() {
  const { t } = useLocale();
  return (
    <Link
      href="/"
      className="flex shrink-0 items-center gap-2"
      aria-label={`${t.common.brand} — ${t.common.home}`}
    >
      <span>
        <span className="block font-display text-[29px] font-semibold leading-none tracking-tight text-plum-600">
          Toy<span className="text-blush-400">Market</span>
        </span>
        <span className="mt-1 block text-[12.5px] font-semibold leading-none text-plum-400">
          {t.common.tagline}
        </span>
      </span>
      <Mascot className="hidden h-[50px] w-[50px] sm:block" />
    </Link>
  );
}

export function Header() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const mounted = useMounted();
  const { locale, t } = useLocale();
  const count = useCart((s) => s.count());
  const setDrawerOpen = useCart((s) => s.setDrawerOpen);
  const authUser = useAuth((s) => s.user);
  const user = mounted ? authUser : null;
  const logout = useAuth((s) => s.logout);
  const categories = useQuery({
    queryKey: queryKeys.categories(),
    queryFn: () => catalogAdapter.categories(),
  });

  return (
    <header className="sticky top-0 z-40 bg-cream/90 backdrop-blur">
      <div className="mx-auto max-w-7xl px-6 pb-2 pt-3 sm:pt-4">
        <div className="flex items-center gap-3">
          <Logo />
          <div className="ms-auto flex items-center gap-2 sm:gap-3">
            <LanguageToggle />
            <Link
              href="/chat"
              className="hidden shrink-0 items-center gap-1.5 rounded-full bg-sage-300 px-4 py-2.5 text-sm font-bold text-sage-900 shadow-soft transition hover:bg-sage-200 md:flex"
            >
              <SparkleIcon className="h-4 w-4" /> {t.common.giftFinder}
            </Link>
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label={fmt(t.common.openCart, { count })}
              className="relative flex h-11 min-w-[44px] shrink-0 items-center justify-center rounded-full bg-white px-3 text-lg shadow-soft transition hover:shadow-card"
            >
              🧺
              <span className="hidden text-sm font-bold text-plum-600 lg:inline">&nbsp;{t.common.cart}</span>
              {mounted && count > 0 && (
                <span className="absolute -end-1 -top-1 min-w-[18px] rounded-full bg-blush-400 px-1 text-center text-[11px] font-bold leading-[18px] text-white ring-2 ring-cream">
                  {count}
                </span>
              )}
            </button>
            {user ? (
              <div className="hidden shrink-0 items-center gap-3 md:flex">
                <Link href="/account/orders" className="text-sm font-bold text-plum-600 hover:text-blush-600">
                  {t.common.orders}
                </Link>
                {user.roles.includes("seller") && (
                  <Link href="/seller" className="text-sm font-bold text-plum-600 hover:text-blush-600">
                    {t.common.sellerCenter}
                  </Link>
                )}
                {user.roles.includes("admin") && (
                  <Link href="/platform" className="text-sm font-bold text-plum-600 hover:text-blush-600">
                    {t.common.platform}
                  </Link>
                )}
                <button onClick={logout} className="text-sm font-semibold text-plum-400 hover:text-plum-600">
                  {t.common.logout}
                </button>
              </div>
            ) : (
              <div className="hidden shrink-0 items-center gap-3 md:flex">
                <Link href="/sell" className="text-sm font-bold text-plum-600 hover:text-blush-600">
                  {t.common.sellOn}
                </Link>
                <Link href="/login" className="text-sm font-bold text-plum-600 hover:text-blush-600">
                  {t.common.login}
                </Link>
                <Link
                  href="/signup"
                  className="rounded-full bg-blush-400 px-4 py-2.5 text-sm font-bold text-white shadow-soft transition hover:bg-blush-500"
                >
                  {t.common.signup}
                </Link>
              </div>
            )}
          </div>
        </div>

        <form
          className="mt-3 flex items-center gap-1.5 rounded-full bg-white py-1.5 pe-1.5 ps-3.5 shadow-card sm:gap-2 sm:ps-4"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : "/search");
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            className="h-5 w-5 shrink-0 text-blush-400"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.8-3.8" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            type="search"
            enterKeyHint="search"
            placeholder={t.common.searchPlaceholder}
            aria-label={t.common.search}
            className="min-h-[40px] w-full min-w-0 bg-transparent text-base font-semibold text-plum-900 outline-none placeholder:text-plum-300 sm:text-[15px]"
          />
          <Link
            href="/chat"
            className="flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-sage-50 px-3 py-2.5 text-xs font-bold text-sage-700 transition hover:bg-sage-100 sm:px-3.5"
          >
            <SparkleIcon className="h-3.5 w-3.5" /> {t.common.aiPicks}
          </Link>
          <button
            className="hidden shrink-0 rounded-full bg-blush-400 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blush-500 sm:block"
            aria-label={t.common.search}
          >
            {t.common.search}
          </button>
        </form>
      </div>

      <nav aria-label={t.common.categories} className="mx-auto max-w-7xl px-6">
        <div className="no-scrollbar -mx-6 flex gap-1 overflow-x-auto px-6 pb-2 text-sm font-semibold text-plum-500 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
          {(categories.data ?? []).slice(0, 8).map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-full px-3 transition hover:bg-white hover:text-blush-600"
            >
              {c.emoji} {categoryName(c, locale)}
            </Link>
          ))}
          <Link
            href="/search?sort=discount"
            className="flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-full px-3 font-bold text-blush-600 transition hover:bg-white"
          >
            ⚡ {t.common.flashDeals}
          </Link>
          <Link
            href="/sell"
            className="flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-full px-3 transition hover:bg-white md:hidden"
          >
            🏪 {t.common.sell}
          </Link>
          {!user && (
            <Link
              href="/login"
              className="flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-full px-3 transition hover:bg-white md:hidden"
            >
              👤 {t.common.login}
            </Link>
          )}
          {user && (
            <Link
              href="/account/orders"
              className="flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-full px-3 transition hover:bg-white md:hidden"
            >
              📦 {t.common.orders}
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}

export function Footer() {
  const pathname = usePathname();
  const { locale, t } = useLocale();
  const categories = useQuery({
    queryKey: queryKeys.categories(),
    queryFn: () => catalogAdapter.categories(),
  });
  return (
    <footer
      className={`mt-12 bg-white/70 pb-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom)+1.5rem)] text-plum-500 sm:mt-16 md:pb-0 ${
        pathname === "/chat" ? "hidden md:block" : ""
      }`}
    >
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 sm:grid-cols-4">
        <div>
          <p className="flex items-center gap-2 font-display text-2xl font-semibold text-plum-600">
            Toy<span className="-ms-2 text-blush-400">Market</span>
            <Mascot className="h-9 w-9" />
          </p>
          <p className="mt-2 text-sm font-medium">{t.common.footerAbout}</p>
        </div>
        <div>
          <p className="font-display font-semibold text-plum-600">{t.common.categories}</p>
          <ul className="mt-2 space-y-1.5 text-sm font-medium">
            {(categories.data ?? []).slice(0, 6).map((c) => (
              <li key={c.slug}>
                <Link className="hover:text-blush-600" href={`/category/${c.slug}`}>
                  {c.emoji} {categoryName(c, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-display font-semibold text-plum-600">{t.common.sell}</p>
          <ul className="mt-2 space-y-1.5 text-sm font-medium">
            <li>
              <Link className="hover:text-blush-600" href="/sell">
                {t.common.openShop}
              </Link>
            </li>
            <li>
              <Link className="hover:text-blush-600" href="/seller">
                {t.common.sellerCenter}
              </Link>
            </li>
            <li>
              <Link className="hover:text-blush-600" href="/signup">
                {t.common.createAccount}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-display font-semibold text-plum-600">{t.common.payments}</p>
          <ul className="mt-2 space-y-1.5 text-sm font-medium">
            <li>💳 {t.common.paddleDigital}</li>
            <li>💳 {t.common.stripeCards}</li>
            <li>💵 {t.common.codPhysical}</li>
          </ul>
        </div>
      </div>
      <p className="border-t border-blush-100 px-6 py-4 text-center text-xs font-medium text-plum-400">
        {t.common.footerNote}
      </p>
    </footer>
  );
}

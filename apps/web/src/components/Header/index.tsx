"use client";

import Link from "next/link";
import { LanguageToggle } from "@/components/LanguageToggle";
import { SparkleIcon } from "@/components/SparkleIcon";
import { Logo } from "@/components/Logo";
import { styles } from "./Header.styles";
import { useHeader } from "./useHeader";

export function Header() {
  const {
    router,
    q,
    setQ,
    mounted,
    locale,
    t,
    count,
    setDrawerOpen,
    user,
    logout,
    categories,
    categoryName,
    fmt,
  } = useHeader();
  return (
    <header className={styles.root}>
      <div className={styles.container}>
        <div className={styles.containerRow}>
          <Logo />
          <div className={styles.containerRow2}>
            <LanguageToggle />
            <Link href="/chat" className={styles.linkPill}>
              <SparkleIcon className={styles.icon} /> {t.common.giftFinder}
            </Link>
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label={fmt(t.common.openCart, { count })}
              className={styles.buttonPill}
            >
              🧺
              <span className={styles.textStrong}>&nbsp;{t.common.cart}</span>
              {mounted && count > 0 && <span className={styles.textPill}>{count}</span>}
            </button>
            {user ? (
              <div className={styles.containerRow3}>
                <Link href="/account/orders" className={styles.linkStrong}>
                  {t.common.orders}
                </Link>
                {user.roles.includes("seller") && (
                  <Link href="/seller" className={styles.linkStrong}>
                    {t.common.sellerCenter}
                  </Link>
                )}
                {user.roles.includes("admin") && (
                  <Link href="/platform" className={styles.linkStrong}>
                    {t.common.platform}
                  </Link>
                )}
                <button onClick={logout} className={styles.buttonStrong}>
                  {t.common.logout}
                </button>
              </div>
            ) : (
              <div className={styles.containerRow3}>
                <Link href="/sell" className={styles.linkStrong}>
                  {t.common.sellOn}
                </Link>
                <Link href="/login" className={styles.linkStrong}>
                  {t.common.login}
                </Link>
                <Link href="/signup" className={styles.linkPill2}>
                  {t.common.signup}
                </Link>
              </div>
            )}
          </div>
        </div>

        <form
          className={styles.formPill}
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
            className={styles.icon2}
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
            className={styles.inputStrong}
          />
          <Link href="/chat" className={styles.linkPill3}>
            <SparkleIcon className={styles.icon3} /> {t.common.aiPicks}
          </Link>
          <button className={styles.buttonPill2} aria-label={t.common.search}>
            {t.common.search}
          </button>
        </form>
      </div>

      <nav aria-label={t.common.categories} className={styles.nav}>
        <div className={styles.containerRow4}>
          {(categories.data ?? []).slice(0, 8).map((c) => (
            <Link key={c.slug} href={`/category/${c.slug}`} className={styles.linkPill4}>
              {c.emoji} {categoryName(c, locale)}
            </Link>
          ))}
          <Link href="/search?sort=discount" className={styles.linkPill5}>
            ⚡ {t.common.flashDeals}
          </Link>
          <Link href="/sell" className={styles.linkPill6}>
            🏪 {t.common.sell}
          </Link>
          {!user && (
            <Link href="/login" className={styles.linkPill6}>
              👤 {t.common.login}
            </Link>
          )}
          {user && (
            <Link href="/account/orders" className={styles.linkPill6}>
              📦 {t.common.orders}
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}

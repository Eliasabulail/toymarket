"use client";

import Link from "next/link";
import { type ReactNode } from "react";
import { RequireLogin } from "@/components/RequireLogin";
import { styles } from "./AccountLayout.styles";
import { useAccountLayout } from "./useAccountLayout";

export function AccountLayout({ children }: { children: ReactNode }) {
  const { locale, t, TABS, pathname, user } = useAccountLayout();
  return (
    <div className={styles.root}>
      <h1 className={styles.headingStrong}>{t.account.title}</h1>
      {user && (
        <p className={styles.paragraph}>
          {user.displayName} · {user.email} · {user.roles.join(", ")}
        </p>
      )}
      <nav className={styles.navRow} aria-label={t.account.title}>
        {TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`${styles.linkPill}${pathname === tab.href ? styles.link : styles.link2}`}
          >
            {tab.label}
          </Link>
        ))}
        {user?.roles.includes("seller") && (
          <Link href="/seller" className={styles.linkPill2}>
            🏪 {t.common.sellerCenter}
          </Link>
        )}
      </nav>
      <div className={styles.container}>
        {user ? children : <RequireLogin what={t.account.seeAccount} locale={locale} />}
      </div>
    </div>
  );
}

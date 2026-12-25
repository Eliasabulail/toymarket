"use client";

import Link from "next/link";
import { type ReactNode } from "react";
import { RequireLogin } from "@/components/RequireLogin";
import { StatusBadge } from "@/components/StatusBadge";
import { styles } from "./SellerLayout.styles";
import { useSellerLayout } from "./useSellerLayout";

export function SellerLayout({ children }: { children: ReactNode }) {
  const { locale, t, TABS, pathname, user, shop, shopName } = useSellerLayout();
  if (!user) {
    return (
      <div className={styles.root}>
        <RequireLogin what={t.seller.openSellerCenter} locale={locale} />
      </div>
    );
  }
  if (!user.roles.includes("seller")) {
    return (
      <div className={styles.containerCentered}>
        <p className={styles.paragraphStrong}>{t.seller.notSeller}</p>
        <p className={styles.paragraph}>{t.seller.notSellerBody}</p>
        <Link href="/sell" className={styles.linkPill}>
          {t.common.openShop}
        </Link>
      </div>
    );
  }
  return (
    <div className={styles.container}>
      <div className={styles.containerRow}>
        <h1 className={styles.headingStrong}>🏪 {t.seller.title}</h1>
        {shop.data && (
          <>
            <span className={styles.textStrong}>{shopName(shop.data, locale)}</span>
            <StatusBadge status={shop.data.status} locale={locale} />
            <Link href={`/shop/${shop.data.slug}`} className={styles.linkStrong}>
              {t.seller.viewPublicShop}{" "}
              <span aria-hidden className={styles.text}>
                →
              </span>
            </Link>
          </>
        )}
      </div>
      {shop.data?.status === "pending" && (
        <p className={styles.paragraphStrong2}>⏳ {t.seller.pendingApproval}</p>
      )}
      {shop.data?.status === "suspended" && (
        <p className={styles.paragraphStrong3}>🚫 {t.seller.suspendedNote}</p>
      )}
      <nav className={styles.navRow} aria-label={t.seller.title}>
        {TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`${styles.linkPill2}${pathname === tab.href ? styles.link : styles.link2}`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      <div className={styles.container2}>{children}</div>
    </div>
  );
}

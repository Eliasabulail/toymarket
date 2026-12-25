"use client";

import Link from "next/link";
import { Mascot } from "@/components/Mascot";
import { styles } from "./Footer.styles";
import { useFooter } from "./useFooter";

export function Footer() {
  const { pathname, locale, t, categories, categoryName } = useFooter();
  return (
    <footer className={`${styles.root}${pathname === styles.root2 ? styles.root3 : ""}`}>
      <div className={styles.containerGrid}>
        <div>
          <p className={styles.paragraphRow}>
            Toy<span className={styles.text}>Market</span>
            <Mascot className={styles.mascot} />
          </p>
          <p className={styles.paragraph}>{t.common.footerAbout}</p>
        </div>
        <div>
          <p className={styles.paragraphStrong}>{t.common.categories}</p>
          <ul className={styles.list}>
            {(categories.data ?? []).slice(0, 6).map((c) => (
              <li key={c.slug}>
                <Link className={styles.link} href={`/category/${c.slug}`}>
                  {c.emoji} {categoryName(c, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className={styles.paragraphStrong}>{t.common.sell}</p>
          <ul className={styles.list}>
            <li>
              <Link className={styles.link} href="/sell">
                {t.common.openShop}
              </Link>
            </li>
            <li>
              <Link className={styles.link} href="/seller">
                {t.common.sellerCenter}
              </Link>
            </li>
            <li>
              <Link className={styles.link} href="/signup">
                {t.common.createAccount}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className={styles.paragraphStrong}>{t.common.payments}</p>
          <ul className={styles.list}>
            <li>💳 {t.common.paddleDigital}</li>
            <li>💳 {t.common.stripeCards}</li>
            <li>💵 {t.common.codPhysical}</li>
          </ul>
        </div>
      </div>
      <p className={styles.paragraphCentered}>{t.common.footerNote}</p>
    </footer>
  );
}

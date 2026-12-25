"use client";

import Link from "next/link";
import { ProductImage } from "@/components/ProductImage";
import { StatusBadge } from "@/components/StatusBadge";
import { styles } from "./SellerDashboardScreen.styles";
import { useSellerDashboardScreen } from "./useSellerDashboardScreen";

export function SellerDashboardScreen() {
  const { locale, t, stats, s, cards, formatDate, formatMoney, fmt, productTitle } =
    useSellerDashboardScreen();
  if (stats.isLoading) return <p className={styles.paragraphCentered}>{t.common.loading}</p>;
  if (stats.isError || !stats.data) {
    return (
      <div className={styles.containerCard}>
        <p className={styles.paragraphStrong}>{t.seller.noShopYet}</p>
        <Link href="/sell" className={styles.linkPill}>
          {t.sell.createTitle}
        </Link>
      </div>
    );
  }
  return (
    <div className={styles.container}>
      <div className={styles.containerGrid}>
        {cards.map((c) => (
          <div key={c.label} className={styles.containerCard2}>
            <p className={styles.paragraph}>{c.icon}</p>
            <p className={styles.paragraphStrong2}>{c.value}</p>
            <p className={styles.paragraph2}>{c.label}</p>
          </div>
        ))}
      </div>

      <div className={styles.containerGrid2}>
        <section className={styles.containerCard2}>
          <div className={styles.containerRow}>
            <h2 className={styles.headingStrong}>{t.seller.recentOrders}</h2>
            <Link href="/seller/orders" className={styles.linkStrong}>
              {t.seller.manage}{" "}
              <span aria-hidden className={styles.text}>
                →
              </span>
            </Link>
          </div>
          {s.recentSubOrders.length === 0 && <p className={styles.paragraph3}>{t.seller.noOrders}</p>}
          <ul className={styles.list}>
            {s.recentSubOrders.map((sub) => (
              <li key={sub.id} className={styles.itemRow}>
                <div className={styles.container2}>
                  <p className={styles.paragraph4}>
                    {sub.items.map((i) => `${i.emoji} ${productTitle(i, locale)} ×${i.quantity}`).join(", ")}
                  </p>
                  <p className={styles.paragraph5}>
                    {sub.paymentMethod === "cod"
                      ? `💵 ${t.common.cod}`
                      : sub.paymentMethod === "paddle"
                        ? "💳 Paddle"
                        : "💳 Stripe"}{" "}
                    · {formatDate(sub.createdAt)}
                  </p>
                </div>
                <div className={styles.container3}>
                  <p className={styles.paragraphStrong3}>{formatMoney(sub.sellerEarningsCents)}</p>
                  <StatusBadge status={sub.status} locale={locale} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.containerCard2}>
          <div className={styles.containerRow}>
            <h2 className={styles.headingStrong}>{t.seller.topProducts}</h2>
            <Link href="/seller/products/new" className={styles.linkStrong}>
              + {t.seller.addProduct}
            </Link>
          </div>
          {s.topProducts.length === 0 && <p className={styles.paragraph3}>{t.seller.noProductsBody}</p>}
          <ul className={styles.list}>
            {s.topProducts.map((p) => (
              <li key={p.id} className={styles.itemRow2}>
                <ProductImage
                  imageUrl={p.imageUrl}
                  gradient={p.gradient}
                  emoji={p.emoji}
                  alt={productTitle(p, locale)}
                  className={styles.productImage}
                  emojiClassName={styles.productImage2}
                />
                <div className={styles.containerRow2}>
                  <p className={styles.paragraphStrong4}>{productTitle(p, locale)}</p>
                  <p className={styles.paragraph5}>
                    {fmt(t.common.sold, { count: p.soldCount.toLocaleString() })} ·{" "}
                    {fmt(t.common.inStock, { count: p.stock })}
                  </p>
                </div>
                <p className={styles.paragraphStrong3}>{formatMoney(p.priceCents)}</p>
              </li>
            ))}
          </ul>
          <div className={styles.containerStrong}>🤖 {t.seller.aiTip}</div>
        </section>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { ProductImage } from "@/components/ProductImage";
import { styles } from "./CartDrawer.styles";
import { useCartDrawer } from "./useCartDrawer";

export function CartDrawer() {
  const {
    locale,
    t,
    drawerOpen,
    setDrawerOpen,
    totalCents,
    remove,
    setQuantity,
    count,
    cartGroups,
    formatMoney,
    fmt,
    productTitle,
  } = useCartDrawer();
  if (!drawerOpen) return null;
  return (
    <div className={styles.rootRow} onClick={() => setDrawerOpen(false)}>
      <aside className={styles.asideRow} onClick={(e) => e.stopPropagation()}>
        <div className={styles.containerRow}>
          <h2 className={styles.headingStrong}>
            🧺 {t.cart.title} ({count()})
          </h2>
          <button
            onClick={() => setDrawerOpen(false)}
            className={styles.buttonRow}
            aria-label={t.cart.closeCart}
          >
            ×
          </button>
        </div>
        <div className={styles.containerRow2}>
          {cartGroups.length === 0 && <p className={styles.paragraphCentered}>{t.cart.empty}</p>}
          {cartGroups.map((group) => (
            <section key={group.shopId}>
              <p className={styles.paragraphStrong}>
                🏪 {group.shopName}
                <span className={styles.text}>
                  {fmt(t.cart.subtotalLine, { amount: formatMoney(group.subtotalCents) })}
                </span>
              </p>
              <ul className={styles.list}>
                {group.items.map((item) => (
                  <li key={item.id} className={styles.itemRow}>
                    <ProductImage
                      imageUrl={item.imageUrl}
                      gradient={item.gradient}
                      emoji={item.emoji}
                      alt={productTitle(item, locale)}
                      className={styles.productImage}
                      emojiClassName={styles.productImage2}
                    />
                    <div className={styles.containerRow3}>
                      <p className={styles.paragraphStrong2}>{productTitle(item, locale)}</p>
                      {Object.entries(item.personalization)
                        .filter(([, v]) => v)
                        .map(([k, v]) => (
                          <p key={k} className={styles.paragraph}>
                            {k}: {v}
                          </p>
                        ))}
                      <p className={styles.paragraph2}>
                        {item.isDigital ? `⚡ ${t.cart.instantDownload}` : `💵 ${t.cart.codAvailable}`}
                      </p>
                      <div className={styles.containerRow4}>
                        <span className={styles.textStrong}>
                          {formatMoney(item.priceCents * item.quantity)}
                        </span>
                        <span className={styles.textRow}>
                          <button
                            aria-label={t.common.decreaseQty}
                            className={styles.buttonRow2}
                            onClick={() => setQuantity(item.id, item.quantity - 1)}
                          >
                            −
                          </button>
                          <span className={styles.textCentered}>{item.quantity}</span>
                          <button
                            aria-label={t.common.increaseQty}
                            className={styles.buttonRow2}
                            onClick={() => setQuantity(item.id, item.quantity + 1)}
                          >
                            +
                          </button>
                        </span>
                        <button className={styles.buttonRow3} onClick={() => remove(item.id)}>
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
            className={styles.container}
            style={{ paddingBottom: "calc(1rem + env(safe-area-inset-bottom))" }}
          >
            <div className={styles.containerRow5}>
              <span>{t.cart.totalBefore}</span>
              <span>{formatMoney(totalCents())}</span>
            </div>
            <Link href="/checkout" onClick={() => setDrawerOpen(false)} className={styles.linkRow}>
              {t.common.checkout}
            </Link>
            <p className={styles.paragraphCentered2}>{t.cart.checkoutNote}</p>
          </div>
        )}
      </aside>
    </div>
  );
}

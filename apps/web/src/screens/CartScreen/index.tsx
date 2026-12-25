"use client";

import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { ProductImage } from "@/components/ProductImage";
import { styles } from "./CartScreen.styles";
import { useCartScreen } from "./useCartScreen";

export function CartScreen() {
  const {
    locale,
    t,
    totalCents,
    remove,
    setQuantity,
    count,
    hasDigital,
    hasPhysical,
    cartGroups,
    formatMoney,
    fmt,
    productTitle,
  } = useCartScreen();
  if (cartGroups.length === 0) {
    return (
      <div className={styles.root}>
        <EmptyState emoji="🧺" title={t.cart.emptyTitle}>
          <p>{t.cart.emptyBody}</p>
          <div className={styles.containerRow}>
            <Link href="/" className={styles.linkPill}>
              {t.cart.startShopping}
            </Link>
            <Link href="/chat" className={styles.linkPill2}>
              ✨ {t.common.giftFinder}
            </Link>
          </div>
        </EmptyState>
      </div>
    );
  }
  return (
    <div className={styles.container}>
      <h1 className={styles.headingStrong}>
        🧺 {t.cart.title} ({count()})
      </h1>
      <p className={styles.paragraph}>{t.cart.groupedNote}</p>

      <div className={styles.containerGrid}>
        <div className={styles.container2}>
          {cartGroups.map((group) => (
            <section key={group.shopId} className={styles.sectionCard}>
              <p className={styles.paragraphStrong}>
                🏪{" "}
                <Link href={`/shop/${group.shopSlug}`} className={styles.link}>
                  {group.shopName}
                </Link>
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
                    <div className={styles.containerRow2}>
                      <Link href={`/product/${item.slug}`} className={styles.linkStrong}>
                        {productTitle(item, locale)}
                      </Link>
                      {Object.entries(item.personalization)
                        .filter(([, v]) => v)
                        .map(([k, v]) => (
                          <p key={k} className={styles.paragraph2}>
                            {k}: {v}
                          </p>
                        ))}
                      <p className={styles.paragraph3}>
                        {item.isDigital
                          ? `⚡ ${t.cart.instantDownload} (Paddle/Stripe)`
                          : `📦 ${t.cart.physicalCod}`}
                      </p>
                      <div className={styles.containerRow3}>
                        <span className={styles.textStrong}>
                          {formatMoney(item.priceCents * item.quantity)}
                        </span>
                        <span className={styles.textRow}>
                          <button
                            aria-label={t.common.decreaseQty}
                            className={styles.buttonRow}
                            onClick={() => setQuantity(item.id, item.quantity - 1)}
                          >
                            −
                          </button>
                          <span className={styles.textCentered}>{item.quantity}</span>
                          <button
                            aria-label={t.common.increaseQty}
                            className={styles.buttonRow}
                            onClick={() => setQuantity(item.id, item.quantity + 1)}
                          >
                            +
                          </button>
                        </span>
                        <button className={styles.buttonRow2} onClick={() => remove(item.id)}>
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

        <aside className={styles.asideCard}>
          <h2 className={styles.headingStrong2}>{t.checkout.orderSummary}</h2>
          <dl className={styles.element}>
            {cartGroups.map((g) => (
              <div key={g.shopId} className={styles.containerRow4}>
                <dt className={styles.element2}>{g.shopName}</dt>
                <dd className={styles.element3}>{formatMoney(g.subtotalCents)}</dd>
              </div>
            ))}
            <div className={styles.containerRow5}>
              <dt>{t.common.subtotal}</dt>
              <dd>{formatMoney(totalCents())}</dd>
            </div>
          </dl>
          <p className={styles.paragraph4}>{t.cart.summaryNote}</p>
          {hasDigital() && hasPhysical() && <p className={styles.paragraph5}>{t.cart.mixedNote}</p>}
          <Link href="/checkout" className={styles.linkPill3}>
            {t.cart.goCheckout}
          </Link>
          <Link href="/" className={styles.linkCentered}>
            {t.checkout.continueShopping}
          </Link>
        </aside>
      </div>

      {hasDigital() && hasPhysical() && <p className={styles.paragraph6}>{t.cart.mixedNote}</p>}

      {/* Sticky summary + checkout bar (mobile), above the bottom tab bar. */}
      <div
        className={styles.containerOverlay}
        style={{ bottom: "calc(var(--bottom-nav-h) + env(safe-area-inset-bottom) + 1.75rem)" }}
      >
        <p className={styles.paragraph7}>{t.cart.summaryNote}</p>
        <div className={styles.containerRow6}>
          <div className={styles.container3}>
            <p className={styles.paragraph8}>{t.common.subtotal}</p>
            <p className={styles.paragraphStrong2}>{formatMoney(totalCents())}</p>
          </div>
          <Link href="/checkout" className={styles.linkRow}>
            {t.common.checkout} ({count()})
          </Link>
        </div>
      </div>
    </div>
  );
}

"use client";

import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { styles } from "./SellerOrdersScreen.styles";
import { useSellerOrdersScreen } from "./useSellerOrdersScreen";

export function SellerOrdersScreen() {
  const {
    locale,
    t,
    filter,
    setFilter,
    notice,
    orders,
    setStatus,
    shown,
    formatDate,
    formatMoney,
    fmt,
    productTitle,
    actionsFor,
  } = useSellerOrdersScreen();
  if (orders.isLoading) return <p className={styles.paragraphCentered}>{t.common.loading}</p>;
  return (
    <div>
      <div className={styles.containerRow}>
        {[
          { value: "all", label: t.seller.allOrders },
          { value: "todo", label: `⏳ ${t.seller.needsAction}` },
          { value: "cod", label: `💵 ${t.common.cod}` },
          { value: "stripe", label: "💳 Stripe" },
          { value: "paddle", label: "💳 Paddle" },
        ].map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`${styles.buttonPill}${filter === f.value ? styles.button : styles.button2}`}
          >
            {f.label}
          </button>
        ))}
      </div>
      {notice && <p className={styles.paragraphStrong}>{notice}</p>}
      {shown.length === 0 && (
        <EmptyState emoji="📦" title={t.seller.noOrdersHere}>
          <p>{t.seller.noOrdersHereBody}</p>
        </EmptyState>
      )}
      <div className={styles.container}>
        {shown.map((sub) => (
          <article key={sub.id} className={styles.cardCard}>
            <div className={styles.containerRow2}>
              <div>
                <p className={styles.paragraphStrong2}>
                  {sub.paymentMethod === "cod"
                    ? `💵 ${t.common.cod}`
                    : sub.paymentMethod === "paddle"
                      ? "💳 Paddle"
                      : "💳 Stripe"}{" "}
                  · {sub.id}
                </p>
                <p className={styles.paragraph}>
                  {fmt(t.seller.buyerLine, { email: sub.buyerEmail })} · {formatDate(sub.createdAt)}
                </p>
              </div>
              <StatusBadge status={sub.status} locale={locale} />
            </div>
            <ul className={styles.list}>
              {sub.items.map((i, idx) => (
                <li key={idx} className={styles.itemRow}>
                  <span>
                    {i.emoji} {productTitle(i, locale)} × {i.quantity}
                    {Object.entries(i.personalization)
                      .filter(([, v]) => v)
                      .map(([k, v]) => (
                        <span key={k} className={styles.text}>
                          {" "}
                          · {k}: {v}
                        </span>
                      ))}
                  </span>
                  <span className={styles.text2}>{formatMoney(i.priceCents * i.quantity)}</span>
                </li>
              ))}
            </ul>
            {sub.codDetails && (
              <p className={styles.paragraphStrong3}>
                💵{" "}
                {fmt(t.seller.deliverTo, {
                  name: sub.codDetails.name,
                  address: sub.codDetails.address,
                  city: sub.codDetails.city,
                })}{" "}
                · 📞 {sub.codDetails.phone}
              </p>
            )}
            <dl className={styles.elementGrid}>
              <div>
                <dt className={styles.text}>{t.common.subtotal}</dt>
                <dd className={styles.paragraphStrong2}>{formatMoney(sub.subtotalCents)}</dd>
              </div>
              <div>
                <dt className={styles.text}>{t.common.shipping}</dt>
                <dd className={styles.paragraphStrong2}>{formatMoney(sub.shippingCents)}</dd>
              </div>
              <div>
                <dt className={styles.text}>
                  {fmt(t.seller.commission, { rate: Math.round(sub.commissionRate * 100) })}
                </dt>
                <dd className={styles.elementStrong}>−{formatMoney(sub.commissionCents)}</dd>
              </div>
              <div>
                <dt className={styles.text}>{t.seller.youEarn}</dt>
                <dd className={styles.elementStrong2}>{formatMoney(sub.sellerEarningsCents)}</dd>
              </div>
            </dl>
            {sub.paymentMethod === "cod" &&
              !["delivered_paid", "refused", "cancelled"].includes(sub.status) && (
                <p className={styles.paragraph2}>{t.seller.codEarningsNote}</p>
              )}
            <div className={styles.containerRow3}>
              {actionsFor(sub, t).map((a) => (
                <button
                  key={a.status}
                  disabled={setStatus.isPending}
                  onClick={() => setStatus.mutate({ subId: sub.id, status: a.status })}
                  className={a.primary ? styles.buttonPill2 : styles.buttonPill3}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

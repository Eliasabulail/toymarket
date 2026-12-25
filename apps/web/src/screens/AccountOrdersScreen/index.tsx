"use client";

import Link from "next/link";
import { OrderProgress as Progress } from "@/components/OrderProgress";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { inputCls } from "@/components/FormControls/FormControls.styles";
import { styles } from "./AccountOrdersScreen.styles";
import { useAccountOrdersScreen } from "./useAccountOrdersScreen";

export function AccountOrdersScreen() {
  const {
    locale,
    t,
    disputeFor,
    setDisputeFor,
    disputeForm,
    setDisputeForm,
    notice,
    orders,
    cancel,
    confirmReceipt,
    dispute,
    formatDate,
    formatMoney,
    fmt,
    productTitle,
  } = useAccountOrdersScreen();
  if (orders.isLoading) return <p className={styles.paragraphCentered}>{t.common.loading}</p>;
  if (!orders.data?.length) {
    return (
      <EmptyState emoji="📦" title={t.account.noOrders}>
        <p>{t.account.noOrdersBody}</p>
        <Link href="/" className={styles.linkPill}>
          {t.cart.startShopping}
        </Link>
      </EmptyState>
    );
  }
  return (
    <div className={styles.container}>
      {notice && <p className={styles.paragraphStrong}>{notice}</p>}
      {orders.data.map((order) => (
        <article key={order.id} className={styles.cardCard}>
          <div className={styles.containerRow}>
            <div>
              <p className={styles.paragraphStrong2}>{fmt(t.account.order, { id: order.id })}</p>
              <p className={styles.paragraph}>
                {formatDate(order.createdAt)} ·{" "}
                {order.paymentMethod === "cod"
                  ? `💵 ${t.checkout.cod}`
                  : order.paymentMethod === "paddle"
                    ? "💳 Paddle"
                    : "💳 Stripe"}{" "}
                · {fmt(t.account.itemsCount, { count: order.itemsCount })}
                {order.couponCode ? ` · ${fmt(t.account.couponLine, { code: order.couponCode })}` : ""}
              </p>
            </div>
            <div className={styles.containerRow2}>
              <span className={styles.textStrong}>{formatMoney(order.totalCents)}</span>
              <StatusBadge status={order.status} locale={locale} />
            </div>
          </div>
          {order.codDetails && (
            <p className={styles.paragraphStrong3}>
              💵{" "}
              {fmt(t.account.codPayLine, {
                amount: formatMoney(order.totalCents),
                name: order.codDetails.name,
                address: order.codDetails.address,
                city: order.codDetails.city,
                phone: order.codDetails.phone,
              })}
            </p>
          )}

          <div className={styles.container2}>
            {order.subOrders.map((sub) => (
              <section key={sub.id} className={styles.section}>
                <div className={styles.containerRow}>
                  <Link href={`/shop/${sub.shopSlug}`} className={styles.linkStrong}>
                    🏪 {sub.shopName}
                  </Link>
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
                {sub.trackingNote && <p className={styles.paragraph2}>🚚 {sub.trackingNote}</p>}
                <Progress sub={sub} />
                <div className={styles.containerRow3}>
                  {sub.status === "delivered" && sub.paymentMethod !== "cod" && (
                    <button onClick={() => confirmReceipt.mutate(sub.id)} className={styles.buttonPill}>
                      {t.account.confirmReceipt}
                    </button>
                  )}
                  {["delivered", "delivered_paid", "completed", "shipped"].includes(sub.status) && (
                    <button
                      onClick={() => setDisputeFor(disputeFor === sub.id ? null : sub.id)}
                      className={styles.buttonPill2}
                    >
                      ⚖️ {t.account.openDispute}
                    </button>
                  )}
                </div>
                {disputeFor === sub.id && (
                  <form
                    className={styles.form}
                    onSubmit={(e) => {
                      e.preventDefault();
                      dispute.mutate();
                    }}
                  >
                    <input
                      className={inputCls}
                      placeholder={t.account.reasonPlaceholder}
                      required
                      value={disputeForm.reason}
                      onChange={(e) => setDisputeForm({ ...disputeForm, reason: e.target.value })}
                    />
                    <textarea
                      className={inputCls}
                      rows={3}
                      placeholder={t.account.describeProblem}
                      required
                      value={disputeForm.description}
                      onChange={(e) => setDisputeForm({ ...disputeForm, description: e.target.value })}
                    />
                    <button disabled={dispute.isPending} className={styles.buttonPill3}>
                      {t.account.submitDispute}
                    </button>
                  </form>
                )}
              </section>
            ))}
          </div>

          {["pending_confirmation", "pending_payment"].includes(order.status) && (
            <button onClick={() => cancel.mutate(order.id)} className={styles.buttonStrong}>
              {t.account.cancelOrder}
            </button>
          )}
        </article>
      ))}
    </div>
  );
}

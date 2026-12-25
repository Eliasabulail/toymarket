"use client";

import { StatusBadge } from "@/components/StatusBadge";
import { styles } from "./SellerEarningsScreen.styles";
import { useSellerEarningsScreen } from "./useSellerEarningsScreen";

export function SellerEarningsScreen() {
  const { locale, t, notice, earnings, request, e, formatDate, formatMoney, fmt } = useSellerEarningsScreen();
  if (earnings.isLoading) return <p className={styles.paragraphCentered}>{t.common.loading}</p>;
  if (!earnings.data) return <p className={styles.paragraphCentered}>{t.seller.noShopFound}</p>;
  return (
    <div className={styles.container}>
      <div className={styles.containerGrid}>
        {[
          {
            label: t.seller.balance,
            value: formatMoney(e.balanceCents),
            icon: "💰",
            hint: t.seller.balanceHint,
          },
          {
            label: t.seller.pendingBalance,
            value: formatMoney(e.pendingCents),
            icon: "⏳",
            hint: t.seller.pendingHint,
          },
          {
            label: t.seller.totalEarnings,
            value: formatMoney(e.totalEarningsCents),
            icon: "📈",
            hint: t.seller.totalEarningsHint,
          },
          {
            label: fmt(t.seller.commissionPaid, { rate: Math.round(e.commissionRate * 100) }),
            value: formatMoney(e.totalCommissionCents),
            icon: "🏛️",
            hint: t.seller.commissionHint,
          },
        ].map((c) => (
          <div key={c.label} className={styles.containerCard}>
            <p className={styles.paragraph}>{c.icon}</p>
            <p className={styles.paragraphStrong}>{c.value}</p>
            <p className={styles.paragraph2}>{c.label}</p>
            <p className={styles.paragraph3}>{c.hint}</p>
          </div>
        ))}
      </div>

      <section className={styles.containerCard}>
        <h2 className={styles.headingStrong}>{t.seller.payouts}</h2>
        <p className={styles.paragraph4}>{e.payoutMethodNote}</p>
        {notice && <p className={styles.paragraphStrong2}>{notice}</p>}
        <button
          onClick={() => request.mutate()}
          disabled={request.isPending || e.balanceCents <= 0}
          className={styles.buttonPill}
        >
          {fmt(t.seller.requestPayoutAmount, { amount: formatMoney(Math.max(0, e.balanceCents)) })}
        </button>
        <div className={styles.container2}>
          {e.payouts.length === 0 && <p className={styles.paragraph5}>{t.seller.noPayouts}</p>}
          {e.payouts.map((p) => (
            <div key={p.id} className={styles.containerRow}>
              <div>
                <p className={styles.paragraphStrong3}>{formatMoney(p.amountCents)}</p>
                <p className={styles.paragraph6}>{p.note}</p>
                <p className={styles.paragraph7}>{formatDate(p.createdAt)}</p>
              </div>
              <StatusBadge status={p.status} locale={locale} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { styles } from "./AccountDisputesScreen.styles";
import { useAccountDisputesScreen } from "./useAccountDisputesScreen";

export function AccountDisputesScreen() {
  const { locale, t, disputes, formatDate, fmt } = useAccountDisputesScreen();
  if (disputes.isLoading) return <p className={styles.paragraphCentered}>{t.common.loading}</p>;
  if (!disputes.data?.length) {
    return (
      <EmptyState emoji="⚖️" title={t.account.noDisputes}>
        <p>{t.account.noDisputesBody}</p>
        <Link href="/account/orders" className={styles.linkPill}>
          {t.account.seeOrders}
        </Link>
      </EmptyState>
    );
  }
  return (
    <ul className={styles.list}>
      {disputes.data.map((d) => (
        <li key={d.id} className={styles.itemCard}>
          <div className={styles.containerRow}>
            <p className={styles.paragraphStrong}>{d.reason}</p>
            <StatusBadge status={d.status} locale={locale} />
          </div>
          <p className={styles.paragraph}>
            {d.shopName} · {fmt(t.account.order, { id: d.orderId })} · {formatDate(d.createdAt)}
          </p>
          <p className={styles.paragraph2}>{d.description}</p>
          {d.resolutionNote && (
            <p className={styles.paragraph3}>
              <span className={styles.paragraphStrong}>{t.account.platformDecision}</span> {d.resolutionNote}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

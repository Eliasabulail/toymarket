"use client";

import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { Stars } from "@/components/Stars";
import { styles } from "./AccountReviewsScreen.styles";
import { useAccountReviewsScreen } from "./useAccountReviewsScreen";

export function AccountReviewsScreen() {
  const { locale, t, reviews, formatDate } = useAccountReviewsScreen();
  if (reviews.isLoading) return <p className={styles.paragraphCentered}>{t.common.loading}</p>;
  if (!reviews.data?.length) {
    return (
      <EmptyState emoji="⭐" title={t.account.noReviews}>
        <p>{t.account.noReviewsBody}</p>
        <Link href="/account/orders" className={styles.linkPill}>
          {t.account.seeOrders}
        </Link>
      </EmptyState>
    );
  }
  return (
    <ul className={styles.list}>
      {reviews.data.map((r) => (
        <li key={r.id} className={styles.itemCard}>
          <p className={styles.paragraph}>{r.productTitle}</p>
          <div className={styles.containerRow}>
            <Stars rating={r.rating} locale={locale} />
            {r.verified && <span className={styles.textPill}>{t.common.verifiedPurchase}</span>}
          </div>
          <p className={styles.paragraphStrong}>{r.title}</p>
          <p className={styles.paragraph2}>{r.body}</p>
          <p className={styles.paragraph3}>{formatDate(r.createdAt)}</p>
        </li>
      ))}
    </ul>
  );
}

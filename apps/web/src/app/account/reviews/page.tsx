"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { EmptyState, Stars } from "@/components/ui";
import { formatDate } from "@/lib/models/format";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { useLocale } from "@/lib/locale";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function ReviewsPage() {
  const { locale, t } = useLocale();
  const token = useAuth((s) => s.token);
  const reviews = useQuery({
    queryKey: queryKeys.myReviews(token),
    queryFn: () => accountAdapter.myReviews(token!),
    enabled: Boolean(token),
  });
  if (reviews.isLoading)
    return <p className="py-10 text-center font-semibold text-plum-400">{t.common.loading}</p>;
  if (!reviews.data?.length) {
    return (
      <EmptyState emoji="⭐" title={t.account.noReviews}>
        <p>{t.account.noReviewsBody}</p>
        <Link
          href="/account/orders"
          className="mt-4 inline-block rounded-full bg-blush-400 px-5 py-2.5 font-bold text-white shadow-soft transition hover:bg-blush-500"
        >
          {t.account.seeOrders}
        </Link>
      </EmptyState>
    );
  }
  return (
    <ul className="space-y-4">
      {reviews.data.map((r) => (
        <li key={r.id} className="rounded-3xl bg-white p-6 shadow-card">
          <p className="text-sm text-plum-400">{r.productTitle}</p>
          <div className="mt-1 flex items-center gap-2">
            <Stars rating={r.rating} locale={locale} />
            {r.verified && (
              <span className="rounded-full bg-sage-100 px-2 py-0.5 text-xs font-semibold text-sage-900">
                {t.common.verifiedPurchase}
              </span>
            )}
          </div>
          <p className="mt-1 font-bold">{r.title}</p>
          <p className="text-sm text-plum-500">{r.body}</p>
          <p className="mt-1 text-xs text-plum-300">{formatDate(r.createdAt)}</p>
        </li>
      ))}
    </ul>
  );
}

"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { EmptyState, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/models/format";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { fmt } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function DisputesPage() {
  const { locale, t } = useLocale();
  const token = useAuth((s) => s.token);
  const disputes = useQuery({
    queryKey: queryKeys.myDisputes(token),
    queryFn: () => accountAdapter.myDisputes(token!),
    enabled: Boolean(token),
  });
  if (disputes.isLoading)
    return <p className="py-10 text-center font-semibold text-plum-400">{t.common.loading}</p>;
  if (!disputes.data?.length) {
    return (
      <EmptyState emoji="⚖️" title={t.account.noDisputes}>
        <p>{t.account.noDisputesBody}</p>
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
      {disputes.data.map((d) => (
        <li key={d.id} className="rounded-3xl bg-white p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-bold">{d.reason}</p>
            <StatusBadge status={d.status} locale={locale} />
          </div>
          <p className="mt-1 text-sm text-plum-400">
            {d.shopName} · {fmt(t.account.order, { id: d.orderId })} · {formatDate(d.createdAt)}
          </p>
          <p className="mt-2 text-sm text-plum-600">{d.description}</p>
          {d.resolutionNote && (
            <p className="mt-2 rounded-2xl bg-cream px-4 py-2.5 text-sm font-medium">
              <span className="font-bold">{t.account.platformDecision}</span> {d.resolutionNote}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { StatusBadge } from "@/components/ui";
import { formatDate, formatMoney } from "@/lib/models/format";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { fmt } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function SellerEarningsPage() {
  const { locale, t } = useLocale();
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState<string | null>(null);
  const earnings = useQuery({
    queryKey: queryKeys.sellerEarnings(token),
    queryFn: () => sellerAdapter.earnings(token!),
    enabled: Boolean(token),
  });
  const request = useMutation({
    mutationFn: () => sellerAdapter.requestPayout(token!),
    onSuccess: (p) => {
      setNotice(fmt(t.seller.payoutRequested, { amount: formatMoney(p.amountCents) }));
      queryClient.invalidateQueries({ queryKey: queryKeys.sellerEarnings() });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.seller.payoutError),
  });

  if (earnings.isLoading)
    return <p className="py-10 text-center font-semibold text-plum-400">{t.common.loading}</p>;
  if (!earnings.data)
    return <p className="py-10 text-center font-semibold text-plum-400">{t.seller.noShopFound}</p>;
  const e = earnings.data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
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
          <div key={c.label} className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
            <p className="text-2xl">{c.icon}</p>
            <p className="mt-1 text-2xl font-bold">{c.value}</p>
            <p className="text-sm font-medium">{c.label}</p>
            <p className="text-xs text-plum-400">{c.hint}</p>
          </div>
        ))}
      </div>

      <section className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
        <h2 className="font-semibold">{t.seller.payouts}</h2>
        <p className="mt-2 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">{e.payoutMethodNote}</p>
        {notice && (
          <p className="mt-3 rounded-2xl bg-sage-50 px-4 py-2.5 text-sm font-semibold text-sage-900">
            {notice}
          </p>
        )}
        <button
          onClick={() => request.mutate()}
          disabled={request.isPending || e.balanceCents <= 0}
          className="mt-4 rounded-full bg-blush-400 px-6 py-3 font-bold text-white shadow-soft transition hover:bg-blush-500 disabled:opacity-50"
        >
          {fmt(t.seller.requestPayoutAmount, { amount: formatMoney(Math.max(0, e.balanceCents)) })}
        </button>
        <div className="mt-5 space-y-3">
          {e.payouts.length === 0 && (
            <p className="text-sm font-medium text-plum-400">{t.seller.noPayouts}</p>
          )}
          {e.payouts.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-cream-200 pb-3 last:border-0"
            >
              <div>
                <p className="font-bold">{formatMoney(p.amountCents)}</p>
                <p className="text-sm text-plum-400">{p.note}</p>
                <p className="text-xs text-plum-300">{formatDate(p.createdAt)}</p>
              </div>
              <StatusBadge status={p.status} locale={locale} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { type SubOrder } from "@toymarket/shared";
import { EmptyState, StatusBadge } from "@/components/ui";
import { formatDate, formatMoney } from "@/lib/models/format";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import type { SellerSubOrder } from "@/lib/models/commerce";
import { fmt, productTitle, statusLabel, type Dict } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

function actionsFor(sub: SubOrder, t: Dict): Array<{ status: string; label: string; primary?: boolean }> {
  if (sub.paymentMethod === "cod") {
    switch (sub.status) {
      case "pending_confirmation":
        return [
          { status: "confirmed", label: `✅ ${t.seller.confirmCod}`, primary: true },
          { status: "cancelled", label: t.common.cancel },
        ];
      case "confirmed":
        return [
          { status: "shipped", label: `🚚 ${t.seller.markShipped}`, primary: true },
          { status: "cancelled", label: t.common.cancel },
        ];
      case "shipped":
        return [
          { status: "delivered_paid", label: `💵 ${t.seller.deliveredCash}`, primary: true },
          { status: "refused", label: t.seller.buyerRefused },
        ];
      default:
        return [];
    }
  }
  switch (sub.status) {
    case "paid":
      return sub.isDigital ? [] : [{ status: "shipped", label: `🚚 ${t.seller.markShipped}`, primary: true }];
    case "shipped":
      return [{ status: "delivered", label: `📬 ${t.seller.markDelivered}`, primary: true }];
    default:
      return [];
  }
}

export default function SellerOrdersPage() {
  const { locale, t } = useLocale();
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);

  const orders = useQuery({
    queryKey: queryKeys.sellerOrders(token),
    queryFn: () => sellerAdapter.sellerOrders(token!),
    enabled: Boolean(token),
  });
  const setStatus = useMutation({
    mutationFn: ({ subId, status }: { subId: string; status: string }) =>
      sellerAdapter.setSubOrderStatus(token!, subId, status),
    onSuccess: (sub) => {
      setNotice(
        sub.status === "delivered_paid"
          ? `💵 ${fmt(t.seller.cashCollectedNote, { amount: formatMoney(sub.sellerEarningsCents) })}`
          : fmt(t.seller.orderNowStatus, { id: sub.id, status: statusLabel(t, sub.status) }),
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.sellerOrders() });
      queryClient.invalidateQueries({ queryKey: queryKeys.sellerDashboard() });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.seller.statusUpdateFailed),
  });

  if (orders.isLoading)
    return <p className="py-10 text-center font-semibold text-plum-400">{t.common.loading}</p>;
  const all = orders.data ?? [];
  const shown = all.filter((o: SellerSubOrder) =>
    filter === "all" ? true : filter === "todo" ? actionsFor(o, t).length > 0 : o.paymentMethod === filter,
  );

  return (
    <div>
      <div className="no-scrollbar -mx-6 mb-4 flex snap-x gap-2 overflow-x-auto scroll-px-6 px-6 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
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
            className={`flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-4 text-sm font-semibold ring-1 sm:min-h-0 sm:py-2 ${
              filter === f.value
                ? "bg-blush-400 text-white shadow-soft ring-blush-400"
                : "bg-white text-plum-600 shadow-soft ring-blush-100 hover:text-blush-600"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      {notice && (
        <p className="mb-4 rounded-2xl bg-sage-50 px-4 py-3 text-sm font-semibold text-sage-900">{notice}</p>
      )}
      {shown.length === 0 && (
        <EmptyState emoji="📦" title={t.seller.noOrdersHere}>
          <p>{t.seller.noOrdersHereBody}</p>
        </EmptyState>
      )}
      <div className="space-y-4">
        {shown.map((sub) => (
          <article key={sub.id} className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold">
                  {sub.paymentMethod === "cod"
                    ? `💵 ${t.common.cod}`
                    : sub.paymentMethod === "paddle"
                      ? "💳 Paddle"
                      : "💳 Stripe"}{" "}
                  · {sub.id}
                </p>
                <p className="text-sm text-plum-400">
                  {fmt(t.seller.buyerLine, { email: sub.buyerEmail })} · {formatDate(sub.createdAt)}
                </p>
              </div>
              <StatusBadge status={sub.status} locale={locale} />
            </div>
            <ul className="mt-3 space-y-1 text-sm">
              {sub.items.map((i, idx) => (
                <li key={idx} className="flex justify-between">
                  <span>
                    {i.emoji} {productTitle(i, locale)} × {i.quantity}
                    {Object.entries(i.personalization)
                      .filter(([, v]) => v)
                      .map(([k, v]) => (
                        <span key={k} className="text-plum-400">
                          {" "}
                          · {k}: {v}
                        </span>
                      ))}
                  </span>
                  <span className="font-medium">{formatMoney(i.priceCents * i.quantity)}</span>
                </li>
              ))}
            </ul>
            {sub.codDetails && (
              <p className="mt-3 rounded-2xl bg-sage-50 px-4 py-2.5 text-sm font-semibold text-sage-900">
                💵{" "}
                {fmt(t.seller.deliverTo, {
                  name: sub.codDetails.name,
                  address: sub.codDetails.address,
                  city: sub.codDetails.city,
                })}{" "}
                · 📞 {sub.codDetails.phone}
              </p>
            )}
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-plum-400">{t.common.subtotal}</dt>
                <dd className="font-bold">{formatMoney(sub.subtotalCents)}</dd>
              </div>
              <div>
                <dt className="text-plum-400">{t.common.shipping}</dt>
                <dd className="font-bold">{formatMoney(sub.shippingCents)}</dd>
              </div>
              <div>
                <dt className="text-plum-400">
                  {fmt(t.seller.commission, { rate: Math.round(sub.commissionRate * 100) })}
                </dt>
                <dd className="font-bold text-red-600">−{formatMoney(sub.commissionCents)}</dd>
              </div>
              <div>
                <dt className="text-plum-400">{t.seller.youEarn}</dt>
                <dd className="font-bold text-sage-700">{formatMoney(sub.sellerEarningsCents)}</dd>
              </div>
            </dl>
            {sub.paymentMethod === "cod" &&
              !["delivered_paid", "refused", "cancelled"].includes(sub.status) && (
                <p className="mt-2 text-xs font-medium text-plum-400">{t.seller.codEarningsNote}</p>
              )}
            <div className="mt-4 flex flex-wrap gap-2">
              {actionsFor(sub, t).map((a) => (
                <button
                  key={a.status}
                  disabled={setStatus.isPending}
                  onClick={() => setStatus.mutate({ subId: sub.id, status: a.status })}
                  className={
                    a.primary
                      ? "min-h-[44px] flex-1 rounded-full bg-blush-400 px-5 py-2.5 font-bold text-white shadow-soft transition hover:bg-blush-500 disabled:opacity-50 sm:flex-none"
                      : "min-h-[44px] flex-1 rounded-full bg-cream px-5 py-2.5 font-bold text-plum-600 ring-1 ring-blush-100 transition hover:text-blush-600 disabled:opacity-50 sm:flex-none"
                  }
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

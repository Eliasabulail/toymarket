"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { type SubOrder } from "@toymarket/shared";
import { EmptyState, StatusBadge, inputCls } from "@/components/ui";
import { formatDate, formatMoney } from "@/lib/models/format";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { ordersAdapter } from "@/lib/adapters/orders.adapter";
import { fmt, productTitle, statusLabel } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

const FLOW = ["pending_confirmation", "confirmed", "shipped", "delivered_paid"];
const FLOW_PREPAID = ["pending_payment", "paid", "shipped", "delivered", "completed"];

function Progress({ sub }: { sub: SubOrder }) {
  const { t } = useLocale();
  const steps =
    sub.paymentMethod === "cod"
      ? FLOW
      : sub.isDigital
        ? ["pending_payment", "paid", "delivered"]
        : FLOW_PREPAID;
  const idx = steps.indexOf(sub.status);
  if (idx === -1) return null;
  return (
    <div className="mt-3 flex items-center gap-1">
      {steps.map((step, i) => (
        <div key={step} className="flex flex-1 items-center gap-1">
          <div className={`h-2 flex-1 rounded-full ${i <= idx ? "bg-sage-500" : "bg-cream-200"}`} />
        </div>
      ))}
      <span className="ms-2 text-xs font-semibold text-plum-400">{statusLabel(t, sub.status)}</span>
    </div>
  );
}

export default function OrdersPage() {
  const { locale, t } = useLocale();
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const [disputeFor, setDisputeFor] = useState<string | null>(null);
  const [disputeForm, setDisputeForm] = useState({ reason: "", description: "" });
  const [notice, setNotice] = useState<string | null>(null);

  const orders = useQuery({
    queryKey: queryKeys.myOrders(token),
    queryFn: () => ordersAdapter.myOrders(token!),
    enabled: Boolean(token),
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: queryKeys.myOrders() });
  const cancel = useMutation({
    mutationFn: (id: string) => ordersAdapter.cancelOrder(token!, id),
    onSuccess: () => {
      setNotice(t.account.orderCancelled);
      refresh();
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.account.cancelFailed),
  });
  const confirmReceipt = useMutation({
    mutationFn: (subId: string) => ordersAdapter.confirmReceipt(token!, subId),
    onSuccess: () => {
      setNotice(t.account.receiptConfirmed);
      refresh();
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.common.somethingWrong),
  });
  const dispute = useMutation({
    mutationFn: () => accountAdapter.createDispute(token!, { subOrderId: disputeFor, ...disputeForm }),
    onSuccess: () => {
      setNotice(t.account.disputeOpened);
      setDisputeFor(null);
      setDisputeForm({ reason: "", description: "" });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.account.disputeError),
  });

  if (orders.isLoading)
    return <p className="py-10 text-center font-semibold text-plum-400">{t.common.loading}</p>;
  if (!orders.data?.length) {
    return (
      <EmptyState emoji="📦" title={t.account.noOrders}>
        <p>{t.account.noOrdersBody}</p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-full bg-blush-400 px-5 py-2.5 font-bold text-white shadow-soft transition hover:bg-blush-500"
        >
          {t.cart.startShopping}
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-5">
      {notice && (
        <p className="rounded-2xl bg-sage-50 px-4 py-3 text-sm font-semibold text-sage-900">{notice}</p>
      )}
      {orders.data.map((order) => (
        <article key={order.id} className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-bold text-plum-700">{fmt(t.account.order, { id: order.id })}</p>
              <p className="text-sm text-plum-400">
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
            <div className="flex items-center gap-3">
              <span className="text-lg font-bold">{formatMoney(order.totalCents)}</span>
              <StatusBadge status={order.status} locale={locale} />
            </div>
          </div>
          {order.codDetails && (
            <p className="mt-2 rounded-2xl bg-sage-50 px-4 py-2.5 text-sm font-semibold text-sage-900">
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

          <div className="mt-4 space-y-4">
            {order.subOrders.map((sub) => (
              <section key={sub.id} className="rounded-3xl bg-cream p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link href={`/shop/${sub.shopSlug}`} className="font-bold hover:underline">
                    🏪 {sub.shopName}
                  </Link>
                  <StatusBadge status={sub.status} locale={locale} />
                </div>
                <ul className="mt-2 space-y-1 text-sm">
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
                {sub.trackingNote && <p className="mt-1.5 text-xs text-plum-400">🚚 {sub.trackingNote}</p>}
                <Progress sub={sub} />
                <div className="mt-3 flex flex-wrap gap-2">
                  {sub.status === "delivered" && sub.paymentMethod !== "cod" && (
                    <button
                      onClick={() => confirmReceipt.mutate(sub.id)}
                      className="rounded-full bg-sage-500 px-4 py-2 text-sm font-bold text-white shadow-soft transition hover:bg-sage-700"
                    >
                      {t.account.confirmReceipt}
                    </button>
                  )}
                  {["delivered", "delivered_paid", "completed", "shipped"].includes(sub.status) && (
                    <button
                      onClick={() => setDisputeFor(disputeFor === sub.id ? null : sub.id)}
                      className="rounded-full bg-white px-4 py-2 text-sm font-bold text-plum-600 shadow-soft ring-1 ring-blush-100 transition hover:text-blush-600"
                    >
                      ⚖️ {t.account.openDispute}
                    </button>
                  )}
                </div>
                {disputeFor === sub.id && (
                  <form
                    className="mt-3 space-y-2 rounded-3xl bg-white p-4"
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
                    <button
                      disabled={dispute.isPending}
                      className="rounded-full bg-plum-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-plum-700 disabled:opacity-50"
                    >
                      {t.account.submitDispute}
                    </button>
                  </form>
                )}
              </section>
            ))}
          </div>

          {["pending_confirmation", "pending_payment"].includes(order.status) && (
            <button
              onClick={() => cancel.mutate(order.id)}
              className="mt-4 text-sm font-bold text-red-600 hover:underline"
            >
              {t.account.cancelOrder}
            </button>
          )}
        </article>
      ))}
    </div>
  );
}

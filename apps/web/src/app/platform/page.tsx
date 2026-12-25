"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";

import { ProductImage, RequireLogin, StatusBadge, inputCls, labelCls } from "@/components/ui";
import { formatDate, formatMoney } from "@/lib/models/format";
import { adminAdapter } from "@/lib/adapters/admin.adapter";
import { fmt, productTitle, shopName, statusLabel } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

const TABS = ["Overview", "Shops", "Products", "Orders", "Disputes", "Payouts", "Settings"] as const;

export default function PlatformPage() {
  const { locale, t } = useLocale();
  const TAB_LABELS: Record<(typeof TABS)[number], string> = {
    Overview: t.platform.overview,
    Shops: t.platform.shopsTitle,
    Products: t.platform.productsTitle,
    Orders: t.platform.ordersTitle,
    Disputes: t.platform.disputesTitle,
    Payouts: t.platform.payoutsTitle,
    Settings: t.platform.settings,
  };
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const [notice, setNotice] = useState<string | null>(null);
  const [settings, setSettings] = useState({ commissionPercent: "", codFeeUsd: "" });

  const isAdmin = Boolean(user?.roles.includes("admin"));
  const stats = useQuery({
    queryKey: queryKeys.platformStats(token),
    queryFn: () => adminAdapter.platformStats(token!),
    enabled: Boolean(token && isAdmin),
  });
  const shops = useQuery({
    queryKey: queryKeys.platformShops(token),
    queryFn: () => adminAdapter.platformShops(token!),
    enabled: Boolean(token && isAdmin && tab === "Shops"),
  });
  const products = useQuery({
    queryKey: queryKeys.platformProducts(token),
    queryFn: () => adminAdapter.platformProducts(token!),
    enabled: Boolean(token && isAdmin && tab === "Products"),
  });
  const orders = useQuery({
    queryKey: queryKeys.platformOrders(token),
    queryFn: () => adminAdapter.platformOrders(token!),
    enabled: Boolean(token && isAdmin && tab === "Orders"),
  });
  const disputes = useQuery({
    queryKey: queryKeys.platformDisputes(token),
    queryFn: () => adminAdapter.platformDisputes(token!),
    enabled: Boolean(token && isAdmin && tab === "Disputes"),
  });
  const payouts = useQuery({
    queryKey: queryKeys.platformPayouts(token),
    queryFn: () => adminAdapter.platformPayouts(token!),
    enabled: Boolean(token && isAdmin && tab === "Payouts"),
  });

  const invalidate = () => {
    for (const key of [
      queryKeys.platformStats(),
      queryKeys.platformShops(),
      queryKeys.platformProducts(),
      queryKeys.platformOrders(),
      queryKeys.platformDisputes(),
      queryKeys.platformPayouts(),
    ]) {
      void queryClient.invalidateQueries({ queryKey: key });
    }
  };
  const shopStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      adminAdapter.setShopStatus(token!, id, status),
    onSuccess: (s) => {
      setNotice(
        fmt(t.platform.shopNowStatus, { name: shopName(s, locale), status: statusLabel(t, s.status) }),
      );
      invalidate();
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.common.somethingWrong),
  });
  const productStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      adminAdapter.setProductStatus(token!, id, status),
    onSuccess: (p) => {
      setNotice(
        fmt(t.platform.productNowStatus, {
          title: productTitle(p, locale),
          status: statusLabel(t, p.status),
        }),
      );
      invalidate();
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.common.somethingWrong),
  });
  const resolve = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      adminAdapter.resolveDispute(
        token!,
        id,
        status,
        status === "resolved" ? t.platform.resolvedNote : t.platform.rejectedNote,
      ),
    onSuccess: () => {
      setNotice(t.platform.disputeUpdated);
      invalidate();
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.common.somethingWrong),
  });
  const payoutPaid = useMutation({
    mutationFn: (id: string) => adminAdapter.payoutPaid(token!, id),
    onSuccess: () => {
      setNotice(t.platform.payoutMarked);
      invalidate();
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.common.somethingWrong),
  });
  const saveSettings = useMutation({
    mutationFn: () =>
      adminAdapter.platformSettings(token!, {
        commissionRate: settings.commissionPercent ? parseFloat(settings.commissionPercent) / 100 : undefined,
        codFeeCents: settings.codFeeUsd ? Math.round(parseFloat(settings.codFeeUsd) * 100) : undefined,
      }),
    onSuccess: (s) => {
      setNotice(
        fmt(t.platform.settingsSavedDetail, {
          rate: Math.round(s.commissionRate * 100),
          amount: formatMoney(s.codFeeCents),
        }),
      );
      invalidate();
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.seller.saveFailed),
  });

  if (!user)
    return (
      <div className="py-6">
        <RequireLogin what={t.platform.openPlatformAdmin} locale={locale} />
      </div>
    );
  if (!isAdmin) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-bold text-plum-700">{t.platform.adminOnly}</p>
        <p className="mt-1 font-medium text-plum-400">{t.platform.loginHint}</p>
      </div>
    );
  }

  const s = stats.data;
  return (
    <div className="py-4 sm:py-6">
      <h1 className="text-xl font-semibold sm:text-3xl">👑 {t.platform.title}</h1>
      <p className="mt-1 font-medium text-plum-400">{t.platform.subtitle}</p>
      <nav
        className="no-scrollbar -mx-6 mt-4 flex snap-x gap-2 overflow-x-auto scroll-px-6 px-6 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        aria-label={t.platform.title}
      >
        {TABS.map((tabName) => (
          <button
            key={tabName}
            onClick={() => setTab(tabName)}
            className={`flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-4 text-sm font-semibold ring-1 sm:min-h-0 sm:py-2 ${
              tab === tabName
                ? "bg-blush-400 text-white shadow-soft ring-blush-400"
                : "bg-white text-plum-600 shadow-soft ring-blush-100 hover:text-blush-600"
            }`}
          >
            {TAB_LABELS[tabName]}
            {tabName === "Disputes" && s?.openDisputes ? ` (${s.openDisputes})` : ""}
          </button>
        ))}
      </nav>
      {notice && (
        <p className="mt-4 rounded-2xl bg-sage-50 px-4 py-3 text-sm font-semibold text-sage-900">{notice}</p>
      )}

      <div className="mt-4 sm:mt-6">
        {tab === "Overview" &&
          (s ? (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                { label: t.platform.gmvLabel, value: formatMoney(s.gmvCents), icon: "🧾" },
                {
                  label: fmt(t.platform.commissionEarned, { rate: Math.round(s.commissionRate * 100) }),
                  value: formatMoney(s.commissionCents),
                  icon: "💰",
                },
                { label: t.platform.orders, value: String(s.ordersCount), icon: "📦" },
                { label: t.platform.openDisputes, value: String(s.openDisputes), icon: "⚖️" },
                { label: t.platform.buyers, value: String(s.buyersCount), icon: "🧸" },
                { label: t.platform.sellers, value: String(s.sellersCount), icon: "🏪" },
                { label: t.platform.shops, value: String(s.shopsCount), icon: "🏬" },
                { label: t.platform.products, value: String(s.productsCount), icon: "🧸" },
              ].map((c) => (
                <div key={c.label} className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
                  <p className="text-xl sm:text-2xl">{c.icon}</p>
                  <p className="mt-1 truncate text-xl font-bold sm:text-2xl">{c.value}</p>
                  <p className="text-xs text-plum-400 sm:text-sm">{c.label}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-10 text-center font-semibold text-plum-400">{t.common.loading}</p>
          ))}

        {tab === "Shops" && (
          <div className="space-y-3">
            {(shops.data ?? []).map((shop) => (
              <article
                key={shop.id}
                className="flex flex-wrap items-center gap-4 rounded-3xl bg-white p-5 shadow-card sm:p-6"
              >
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-bold text-white"
                  style={{ backgroundColor: shop.brandColor }}
                >
                  {shopName(shop, locale).charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">
                    <Link href={`/shop/${shop.slug}`} className="hover:text-blush-600">
                      {shopName(shop, locale)}
                    </Link>{" "}
                    <StatusBadge status={shop.status} locale={locale} />
                  </p>
                  <p className="text-sm text-plum-400">
                    {shop.ownerEmail} ·{" "}
                    {fmt(t.platform.shopLine, {
                      products: shop.productsCount,
                      orders: shop.ordersCount,
                      revenue: formatMoney(shop.revenueCents),
                      commission: formatMoney(shop.commissionCents),
                    })}
                  </p>
                </div>
                <div className="flex gap-2">
                  {shop.status !== "active" && (
                    <button
                      onClick={() => shopStatus.mutate({ id: shop.id, status: "active" })}
                      className="rounded-full bg-sage-500 px-4 py-2 text-sm font-bold text-white shadow-soft transition hover:bg-sage-700"
                    >
                      {shop.status === "pending" ? `✅ ${t.platform.approve}` : t.platform.reactivate}
                    </button>
                  )}
                  {shop.status === "active" && (
                    <button
                      onClick={() => shopStatus.mutate({ id: shop.id, status: "suspended" })}
                      className="rounded-full px-4 py-2 text-sm font-bold text-red-600 ring-1 ring-red-200 transition hover:bg-red-50"
                    >
                      {t.platform.suspend}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === "Products" && (
          <div className="space-y-3">
            {(products.data ?? []).map((p) => (
              <article
                key={p.id}
                className="flex flex-wrap items-center gap-4 rounded-3xl bg-white p-5 shadow-card"
              >
                <ProductImage
                  imageUrl={p.imageUrl}
                  gradient={p.gradient}
                  emoji={p.emoji}
                  alt={productTitle(p, locale)}
                  className="h-12 w-12 shrink-0 rounded-2xl"
                  emojiClassName="text-2xl"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 font-bold text-plum-700">{productTitle(p, locale)}</p>
                  <p className="text-sm text-plum-400">
                    {p.shopName} · {formatMoney(p.priceCents)} ·{" "}
                    {fmt(t.common.sold, { count: p.soldCount.toLocaleString() })}
                  </p>
                </div>
                <StatusBadge status={p.status} locale={locale} />
                {p.status === "active" ? (
                  <button
                    onClick={() => productStatus.mutate({ id: p.id, status: "hidden" })}
                    className="rounded-full px-4 py-2 text-sm font-bold text-red-600 ring-1 ring-red-200 transition hover:bg-red-50"
                  >
                    {t.platform.hideListing}
                  </button>
                ) : (
                  <button
                    onClick={() => productStatus.mutate({ id: p.id, status: "active" })}
                    className="rounded-full bg-sage-500 px-4 py-2 text-sm font-bold text-white shadow-soft transition hover:bg-sage-700"
                  >
                    {t.platform.reactivate}
                  </button>
                )}
              </article>
            ))}
          </div>
        )}

        {tab === "Orders" && (
          <div className="space-y-3">
            {(orders.data ?? []).map((o) => (
              <article key={o.id} className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">
                    {o.id} · {o.email} ·{" "}
                    {o.paymentMethod === "cod"
                      ? `💵 ${t.common.cod}`
                      : o.paymentMethod === "paddle"
                        ? "💳 Paddle"
                        : "💳 Stripe"}
                  </p>
                  <div className="flex items-center gap-3">
                    <span className="font-bold">{formatMoney(o.totalCents)}</span>
                    <StatusBadge status={o.status} locale={locale} />
                  </div>
                </div>
                <ul className="mt-2 space-y-1 text-sm text-plum-500">
                  {o.subOrders.map((sub) => (
                    <li key={sub.id} className="flex flex-wrap justify-between gap-2">
                      <span>
                        🏪 {sub.shopName}:{" "}
                        {sub.items.map((i) => `${productTitle(i, locale)} ×${i.quantity}`).join(", ")}
                      </span>
                      <span>
                        {fmt(t.platform.commissionLine, { amount: formatMoney(sub.commissionCents) })} ·{" "}
                        <StatusBadge status={sub.status} locale={locale} />
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}

        {tab === "Disputes" && (
          <div className="space-y-3">
            {(disputes.data ?? []).length === 0 && (
              <p className="py-10 text-center font-semibold text-plum-400">{t.platform.noDisputes}</p>
            )}
            {(disputes.data ?? []).map((d) => (
              <article key={d.id} className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">{d.reason}</p>
                  <StatusBadge status={d.status} locale={locale} />
                </div>
                <p className="mt-1 text-sm text-plum-400">
                  {d.shopName} · {fmt(t.account.order, { id: d.orderId })} · {formatDate(d.createdAt)}
                </p>
                <p className="mt-2 text-sm">{d.description}</p>
                {d.aiSummary && (
                  <p className="mt-2 rounded-2xl bg-blush-50 px-4 py-2.5 text-sm font-medium text-blush-700">
                    🤖 {d.aiSummary}
                  </p>
                )}
                {d.resolutionNote && (
                  <p className="mt-2 text-sm">
                    <span className="font-bold">{t.platform.decision}</span> {d.resolutionNote}
                  </p>
                )}
                {d.status === "open" && (
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => resolve.mutate({ id: d.id, status: "resolved" })}
                      className="rounded-full bg-sage-500 px-5 py-2.5 text-sm font-bold text-white shadow-soft transition hover:bg-sage-700"
                    >
                      {t.platform.resolveForBuyer}
                    </button>
                    <button
                      onClick={() => resolve.mutate({ id: d.id, status: "rejected" })}
                      className="rounded-full bg-cream px-5 py-2.5 text-sm font-bold text-plum-600 ring-1 ring-blush-100 transition hover:text-blush-600"
                    >
                      {t.platform.rejectDispute}
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {tab === "Payouts" && (
          <div className="space-y-3">
            <p className="rounded-3xl bg-amber-50 px-5 py-4 text-sm font-medium text-amber-900">
              {t.platform.payoutsNote}
            </p>
            {(payouts.data ?? []).length === 0 && (
              <p className="py-6 text-center font-semibold text-plum-400">{t.platform.noPayoutRequests}</p>
            )}
            {(payouts.data ?? []).map((p) => (
              <article
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-5 shadow-card sm:p-6"
              >
                <div>
                  <p className="font-bold">
                    {formatMoney(p.amountCents)} → {p.shopName}
                  </p>
                  <p className="text-sm text-plum-400">
                    {p.note} · {formatDate(p.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={p.status} locale={locale} />
                  {p.status === "pending" && (
                    <button
                      onClick={() => payoutPaid.mutate(p.id)}
                      className="rounded-full bg-sage-500 px-4 py-2 text-sm font-bold text-white shadow-soft transition hover:bg-sage-700"
                    >
                      {t.platform.markManuallyPaid}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === "Settings" && s && (
          <form
            className="mx-auto max-w-xl space-y-4 rounded-[32px] bg-white p-6 shadow-card sm:p-8"
            onSubmit={(e) => {
              e.preventDefault();
              setNotice(null);
              saveSettings.mutate();
            }}
          >
            <h2 className="text-lg font-semibold">{t.platform.marketplaceSettings}</h2>
            <div>
              <label className={labelCls}>
                {fmt(t.platform.commissionRateCurrent, { rate: Math.round(s.commissionRate * 100) })}
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                max={50}
                className={inputCls}
                placeholder={String(Math.round(s.commissionRate * 100))}
                value={settings.commissionPercent}
                onChange={(e) => setSettings({ ...settings, commissionPercent: e.target.value })}
              />
              <p className="mt-1 text-xs font-medium text-plum-400">{t.platform.commissionNote}</p>
            </div>
            <div>
              <label className={labelCls}>
                {fmt(t.platform.codFeeCurrent, { amount: formatMoney(s.codFeeCents) })}
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={100}
                className={inputCls}
                placeholder={(s.codFeeCents / 100).toFixed(2)}
                value={settings.codFeeUsd}
                onChange={(e) => setSettings({ ...settings, codFeeUsd: e.target.value })}
              />
              <p className="mt-1 text-xs font-medium text-plum-400">{t.platform.codFeeNote}</p>
            </div>
            <button
              disabled={saveSettings.isPending}
              className="w-full rounded-full bg-blush-400 py-3 font-bold text-white shadow-soft transition hover:bg-blush-500 disabled:opacity-50"
            >
              {saveSettings.isPending ? t.common.saving : t.platform.saveSettings}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

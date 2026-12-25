"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo, useState } from "react";
import { type Order, type PaymentMethod } from "@toymarket/shared";
import { EmptyState, StatusBadge, inputCls, labelCls } from "@/components/ui";
import { formatMoney } from "@/lib/models/format";
import { ordersAdapter } from "@/lib/adapters/orders.adapter";
import { fmt, productTitle } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import { useShallow } from "zustand/react/shallow";
import { useCart } from "@/stores/cart";

const METHOD_ICONS: Record<PaymentMethod, string> = { paddle: "💳", stripe: "💳", cod: "💵" };

export default function CheckoutPage() {
  const { locale, t } = useLocale();
  const methodMeta: Record<PaymentMethod, { title: string; blurb: string }> = {
    paddle: { title: t.checkout.paddle, blurb: t.checkout.paddleDesc },
    stripe: { title: t.checkout.stripe, blurb: t.checkout.stripeDesc },
    cod: { title: t.checkout.cod, blurb: t.checkout.codDesc },
  };
  const { items, groups, totalCents, clear, hasDigital, hasPhysical } = useCart(
    useShallow((s) => ({
      items: s.items,
      groups: s.groups,
      totalCents: s.totalCents,
      clear: s.clear,
      hasDigital: s.hasDigital,
      hasPhysical: s.hasPhysical,
    })),
  );
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const [email, setEmail] = useState(user?.email ?? "");
  const [couponCode, setCouponCode] = useState("");
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [cod, setCod] = useState({ name: "", phone: "", address: "", city: "" });
  const [order, setOrder] = useState<Order | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const methodsInfo = useQuery({
    queryKey: queryKeys.paymentMethods(),
    queryFn: () => ordersAdapter.paymentMethods(),
  });

  const validMethods = useMemo<PaymentMethod[]>(() => {
    const digital = hasDigital();
    const physical = hasPhysical();
    const list: PaymentMethod[] = [];
    if (digital && !physical) list.push("paddle");
    list.push("stripe");
    if (physical && !digital) list.push("cod");
    return list;
  }, [items]); // eslint-disable-line react-hooks/exhaustive-deps

  const selected: PaymentMethod =
    method && validMethods.includes(method)
      ? method
      : validMethods.includes("cod")
        ? "cod"
        : (validMethods[0] ?? "stripe");

  const codFee = selected === "cod" ? (methodsInfo.data?.cod.feeCents ?? 0) : 0;

  const placeOrder = useMutation({
    mutationFn: () =>
      ordersAdapter.createOrder(
        {
          email,
          couponCode: couponCode.trim() || undefined,
          paymentMethod: selected,
          codDetails: selected === "cod" ? cod : undefined,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            personalization: i.personalization,
          })),
        },
        token,
      ),
    onSuccess: async (created) => {
      setOrder(created);
      clear();
      if (created.paymentMethod === "stripe") {
        const session = await ordersAdapter.stripeSession(created.id).catch(() => null);
        if (session?.status === "created" && session.url) {
          window.location.href = session.url;
          return;
        }
        setMessage(session?.message ?? t.checkout.stripeNotConfigured);
      } else if (created.paymentMethod === "paddle") {
        const checkout = await ordersAdapter.paddleCheckout(created.id).catch(() => null);
        setMessage(
          checkout?.status === "created"
            ? t.checkout.paddleCreated
            : (checkout?.message ?? t.checkout.paddleNotConfigured),
        );
      } else {
        setMessage(t.checkout.codPlaced);
      }
    },
    onError: (e) => setMessage(e instanceof Error ? e.message : t.checkout.errorGeneric),
  });

  const demoPay = useMutation({
    mutationFn: () => ordersAdapter.demoPay(order!.id),
    onSuccess: (paid) => {
      setOrder(paid);
      setMessage(t.checkout.demoPaid);
    },
    onError: (e) => setMessage(e instanceof Error ? e.message : t.checkout.demoPayError),
  });

  if (order) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <div className="rounded-[32px] bg-white p-6 shadow-card sm:p-8">
          <h1 className="text-2xl font-semibold">✅ {fmt(t.checkout.orderNumber, { id: order.id })}</h1>
          <p className="mt-1 text-plum-400">
            {METHOD_ICONS[order.paymentMethod]} {methodMeta[order.paymentMethod].title} · {t.common.total}{" "}
            {formatMoney(order.totalCents)}
            {order.codFeeCents > 0
              ? ` (${fmt(t.checkout.inclCodFee, { amount: formatMoney(order.codFeeCents) })})`
              : ""}
          </p>
          {message && (
            <p className="mt-3 rounded-2xl bg-sage-50 px-4 py-3 text-sm font-semibold text-sage-900">
              {message}
            </p>
          )}
          <div className="mt-5 space-y-4">
            {order.subOrders.map((sub) => (
              <section key={sub.id} className="rounded-3xl bg-cream p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">🏪 {sub.shopName}</p>
                  <StatusBadge status={sub.status} locale={locale} />
                </div>
                <ul className="mt-2 space-y-1 text-sm">
                  {sub.items.map((i, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span>
                        {i.emoji} {productTitle(i, locale)} × {i.quantity}
                      </span>
                      <span className="font-medium">{formatMoney(i.priceCents * i.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-plum-400">
                  {sub.isDigital
                    ? t.checkout.digitalDelivery
                    : fmt(t.checkout.shippingLine, {
                        amount: sub.shippingCents === 0 ? t.common.free : formatMoney(sub.shippingCents),
                      })}
                  {sub.discountCents > 0
                    ? ` · ${fmt(t.checkout.discountLine, { amount: formatMoney(sub.discountCents) })}`
                    : ""}
                </p>
              </section>
            ))}
          </div>
          {order.paymentMethod !== "cod" && order.status === "pending_payment" && (
            <button
              onClick={() => demoPay.mutate()}
              disabled={demoPay.isPending}
              className="mt-5 w-full rounded-full bg-plum-900 py-3 font-bold text-white transition hover:bg-plum-700 disabled:opacity-50"
            >
              🧪 {t.checkout.demoSimulate}
            </button>
          )}
          <div className="mt-5 flex gap-3">
            <Link
              href="/account/orders"
              className="flex-1 rounded-full bg-blush-400 py-3 text-center font-bold text-white shadow-soft transition hover:bg-blush-500"
            >
              {t.checkout.trackOrders}
            </Link>
            <Link
              href="/"
              className="flex-1 rounded-full py-3 text-center font-bold text-plum-600 ring-1 ring-blush-100 transition hover:bg-blush-50"
            >
              {t.checkout.continueShopping}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-10">
        <EmptyState emoji="🧺" title={t.checkout.emptyTitle}>
          <p>{t.checkout.emptyBody}</p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-full bg-blush-400 px-5 py-2.5 font-bold text-white shadow-soft transition hover:bg-blush-500"
          >
            {t.checkout.browseMarket}
          </Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="pb-36 pt-4 sm:py-6 md:pb-6">
      <h1 className="text-xl font-semibold sm:text-3xl">{t.checkout.title}</h1>
      <div className="mt-4 grid gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-[1fr_360px]">
        <form
          id="checkout-form"
          className="space-y-4 sm:space-y-6"
          onSubmit={(e) => {
            e.preventDefault();
            setMessage(null);
            placeOrder.mutate();
          }}
        >
          <section className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
            <h2 className="mb-3 font-semibold">{t.checkout.contact}</h2>
            <label className={labelCls}>{t.checkout.emailLabel}</label>
            <input
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              enterKeyHint="next"
              className={inputCls}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            {!user && (
              <p className="mt-2 text-sm text-plum-400">
                {t.checkout.guestNote}{" "}
                <Link href="/login" className="font-bold text-blush-600 hover:underline">
                  {t.common.login}
                </Link>{" "}
                {t.checkout.guestLoginNote}
              </p>
            )}
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
            <h2 className="mb-1 font-semibold">{t.checkout.paymentMethod}</h2>
            <p className="mb-3 text-sm text-plum-400">
              {hasDigital() && hasPhysical()
                ? t.checkout.mixedCartNote
                : hasDigital()
                  ? t.checkout.digitalNote
                  : t.checkout.physicalNote}
            </p>
            <div className="space-y-2.5">
              {(Object.keys(methodMeta) as PaymentMethod[]).map((m) => {
                const valid = validMethods.includes(m);
                const info = methodsInfo.data?.[m];
                const configured =
                  m === "cod" ? true : (info as { configured?: boolean } | undefined)?.configured;
                return (
                  <label
                    key={m}
                    className={`flex min-h-[72px] cursor-pointer items-start gap-3 rounded-3xl p-5 ring-1 transition active:scale-[0.99] ${
                      !valid
                        ? "cursor-not-allowed bg-cream opacity-50 ring-blush-100"
                        : selected === m
                          ? "bg-brand-50 ring-2 ring-blush-300"
                          : "ring-blush-100 hover:bg-cream"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      className="mt-1 h-5 w-5 shrink-0 accent-blush-400"
                      disabled={!valid}
                      checked={selected === m}
                      onChange={() => setMethod(m)}
                    />
                    <span className="flex-1">
                      <span className="flex flex-wrap items-center gap-2 font-bold">
                        <span className="text-xl" aria-hidden>
                          {METHOD_ICONS[m]}
                        </span>{" "}
                        {methodMeta[m].title}
                        {m === "cod" && methodsInfo.data && (
                          <span className="rounded-full bg-sage-100 px-2 py-0.5 text-xs font-semibold text-sage-900">
                            {fmt(t.checkout.feeBadge, { amount: formatMoney(methodsInfo.data.cod.feeCents) })}
                          </span>
                        )}
                        {valid && !configured && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                            {t.checkout.notConfiguredDemo}
                          </span>
                        )}
                        {!valid && (
                          <span className="rounded-full bg-cream-200 px-2 py-0.5 text-xs font-semibold text-plum-500">
                            {t.checkout.notValidCart}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-sm text-plum-400">{methodMeta[m].blurb}</span>
                    </span>
                  </label>
                );
              })}
            </div>

            {selected === "cod" && (
              <div className="mt-4 grid gap-3 rounded-3xl bg-sage-50 p-5 sm:grid-cols-2">
                <p className="font-bold text-sage-900 sm:col-span-2">💵 {t.checkout.codDetailsTitle}</p>
                <div>
                  <label className={labelCls}>{t.checkout.fullName} *</label>
                  <input
                    required
                    autoComplete="name"
                    enterKeyHint="next"
                    className={inputCls}
                    value={cod.name}
                    onChange={(e) => setCod({ ...cod, name: e.target.value })}
                    placeholder={t.checkout.namePlaceholder}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.checkout.phone} *</label>
                  <input
                    required
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    enterKeyHint="next"
                    className={inputCls}
                    value={cod.phone}
                    onChange={(e) => setCod({ ...cod, phone: e.target.value })}
                    placeholder="+970 59…"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>{t.checkout.address} *</label>
                  <input
                    required
                    autoComplete="street-address"
                    enterKeyHint="next"
                    className={inputCls}
                    value={cod.address}
                    onChange={(e) => setCod({ ...cod, address: e.target.value })}
                    placeholder={t.checkout.addressPlaceholder}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.checkout.city} *</label>
                  <input
                    required
                    autoComplete="address-level2"
                    enterKeyHint="done"
                    className={inputCls}
                    value={cod.city}
                    onChange={(e) => setCod({ ...cod, city: e.target.value })}
                    placeholder={t.checkout.city}
                  />
                </div>
                <p className="self-end text-xs font-medium text-sage-900">{t.checkout.codSellerNote}</p>
              </div>
            )}
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
            <h2 className="mb-3 font-semibold">{t.checkout.couponTitle}</h2>
            <input
              className={inputCls}
              autoCapitalize="characters"
              autoCorrect="off"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder={t.checkout.couponPlaceholder}
            />
          </section>

          {message && (
            <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{message}</p>
          )}
          <button
            disabled={placeOrder.isPending}
            className="hidden w-full rounded-full bg-blush-400 py-3.5 text-lg font-bold text-white shadow-soft transition hover:bg-blush-500 disabled:opacity-50 md:block"
          >
            {placeOrder.isPending
              ? t.checkout.placing
              : selected === "cod"
                ? fmt(t.checkout.placeCodOrder, { amount: formatMoney(totalCents() + codFee) })
                : fmt(t.checkout.placeOrderAmount, { amount: formatMoney(totalCents()) })}
          </button>
        </form>

        <aside className="h-fit rounded-3xl bg-white p-5 shadow-card sm:p-6 lg:sticky lg:top-40">
          <h2 className="font-semibold">{t.checkout.summaryBySeller}</h2>
          <div className="mt-3 space-y-4">
            {groups().map((g) => (
              <div key={g.shopId}>
                <p className="text-sm font-bold">🏪 {g.shopName}</p>
                <ul className="mt-1 space-y-1 text-sm text-plum-500">
                  {g.items.map((i) => (
                    <li key={i.id} className="flex justify-between gap-3">
                      <span className="line-clamp-1">
                        {i.emoji} {productTitle(i, locale)} × {i.quantity}
                      </span>
                      <span>{formatMoney(i.priceCents * i.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-1 flex justify-between text-sm font-semibold">
                  <span>{t.common.subtotal}</span>
                  <span>{formatMoney(g.subtotalCents)}</span>
                </p>
              </div>
            ))}
          </div>
          <dl className="mt-4 space-y-1.5 border-t pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-plum-400">{t.checkout.itemsSubtotal}</dt>
              <dd>{formatMoney(totalCents())}</dd>
            </div>
            {codFee > 0 && (
              <div className="flex justify-between">
                <dt className="text-plum-400">{t.checkout.codFeeLabel}</dt>
                <dd>{formatMoney(codFee)}</dd>
              </div>
            )}
            <div className="flex justify-between text-base font-bold">
              <dt>{t.common.total}</dt>
              <dd>{formatMoney(totalCents() + codFee)}</dd>
            </div>
          </dl>
          <p className="mt-2 text-xs font-medium text-plum-400">{t.checkout.summaryNote}</p>
        </aside>
      </div>

      {/* Sticky pay bar (mobile). Bottom tab bar is hidden on /checkout,
          so this sits at the very bottom with safe-area padding. */}
      <div
        className="fixed inset-x-5 bottom-5 z-40 rounded-[28px] bg-white/95 px-5 py-3 shadow-nav backdrop-blur md:hidden"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="mx-auto flex max-w-md items-center gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wide text-plum-400">
              {selected === "cod" ? t.checkout.payOnDelivery : t.common.total}
            </p>
            <p className="truncate text-lg font-bold leading-tight">{formatMoney(totalCents() + codFee)}</p>
          </div>
          <button
            type="submit"
            form="checkout-form"
            disabled={placeOrder.isPending}
            className="min-h-[52px] flex-1 rounded-full bg-blush-400 font-bold text-white shadow-soft transition active:scale-[0.98] disabled:opacity-50"
          >
            {placeOrder.isPending
              ? t.checkout.placing
              : selected === "cod"
                ? t.checkout.placeCodOrderShort
                : fmt(t.checkout.placeOrderMethod, { method: methodMeta[selected].title })}
          </button>
        </div>
        {message && <p className="mx-auto mt-1.5 max-w-md truncate text-xs text-red-600">{message}</p>}
      </div>
    </div>
  );
}

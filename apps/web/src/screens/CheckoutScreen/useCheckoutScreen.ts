import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { type Order, type PaymentMethod } from "@toymarket/shared";
import { formatMoney } from "@/lib/models/format";
import { ordersAdapter } from "@/lib/adapters/orders.adapter";
import { fmt, productTitle } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import { useShallow } from "zustand/react/shallow";
import { useCart } from "@/stores/cart";

export function useCheckoutScreen() {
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
  // Auth rehydrates from storage after first render (skipHydration), so
  // the initializer above usually sees no user; prefill once it arrives,
  // without overwriting anything the buyer typed meanwhile.
  const emailTouched = useRef(false);
  useEffect(() => {
    if (user?.email && !emailTouched.current) setEmail(user.email);
  }, [user?.email]);
  const updateEmail = (value: string) => {
    emailTouched.current = true;
    setEmail(value);
  };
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
    // Derive from items directly: hasDigital/hasPhysical are stable
    // zustand actions reading get(), so depending on them would never
    // recompute when the cart changes.
    const digital = items.some((i) => i.isDigital);
    const physical = items.some((i) => !i.isDigital);
    const list: PaymentMethod[] = [];
    if (digital && !physical) list.push("paddle");
    list.push("stripe");
    if (physical && !digital) list.push("cod");
    return list;
  }, [items]);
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

  return {
    locale,
    t,
    methodMeta,
    items,
    groups,
    totalCents,
    clear,
    hasDigital,
    hasPhysical,
    token,
    user,
    email,
    setEmail: updateEmail,
    couponCode,
    setCouponCode,
    method,
    setMethod,
    cod,
    setCod,
    order,
    setOrder,
    message,
    setMessage,
    methodsInfo,
    validMethods,
    selected,
    codFee,
    placeOrder,
    demoPay,
    formatMoney,
    fmt,
    productTitle,
  };
}

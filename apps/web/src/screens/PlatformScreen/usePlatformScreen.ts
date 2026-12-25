import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { formatDate, formatMoney } from "@/lib/models/format";
import { adminAdapter } from "@/lib/adapters/admin.adapter";
import { fmt, productTitle, shopName, statusLabel } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import type { TABS } from "./PlatformScreen.constants";

export function usePlatformScreen() {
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
  const s = stats.data;

  return {
    locale,
    t,
    TAB_LABELS,
    token,
    user,
    queryClient,
    tab,
    setTab,
    notice,
    setNotice,
    settings,
    setSettings,
    isAdmin,
    stats,
    shops,
    products,
    orders,
    disputes,
    payouts,
    invalidate,
    shopStatus,
    productStatus,
    resolve,
    payoutPaid,
    saveSettings,
    s,
    formatDate,
    formatMoney,
    fmt,
    productTitle,
    shopName,
  };
}

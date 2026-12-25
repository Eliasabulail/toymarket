import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { type SubOrder } from "@toymarket/shared";
import { formatDate, formatMoney } from "@/lib/models/format";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { type SellerSubOrder } from "@/lib/models/commerce";
import { fmt, productTitle, statusLabel, type Dict } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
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

export function useSellerOrdersScreen() {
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
  const all = orders.data ?? [];
  const shown = all.filter((o: SellerSubOrder) =>
    filter === "all" ? true : filter === "todo" ? actionsFor(o, t).length > 0 : o.paymentMethod === filter,
  );

  return {
    locale,
    t,
    token,
    queryClient,
    filter,
    setFilter,
    notice,
    setNotice,
    orders,
    setStatus,
    all,
    shown,
    formatDate,
    formatMoney,
    fmt,
    productTitle,
    actionsFor,
  };
}

import { useQuery } from "@tanstack/react-query";
import { formatDate, formatMoney } from "@/lib/models/format";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { fmt, productTitle } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useSellerDashboardScreen() {
  const { locale, t } = useLocale();
  const token = useAuth((s) => s.token);
  const stats = useQuery({
    queryKey: queryKeys.sellerDashboard(token),
    queryFn: () => sellerAdapter.sellerDashboard(token!),
    enabled: Boolean(token),
  });
  const s = stats.data!;
  const cards = !s
    ? []
    : [
        { label: t.seller.salesAfterDiscounts, value: formatMoney(s.salesCents), icon: "🧾" },
        {
          label: fmt(t.seller.earningsAfterCommission, { rate: Math.round(s.commissionRate * 100) }),
          value: formatMoney(s.earningsCents),
          icon: "💰",
        },
        { label: t.seller.platformCommission, value: formatMoney(s.commissionCents), icon: "🏛️" },
        { label: t.seller.ordersToHandle, value: String(s.pendingOrders), icon: "📦" },
        { label: t.seller.productsListed, value: String(s.productsCount), icon: "🧸" },
        { label: t.seller.shopRating, value: s.shop.rating ? `${s.shop.rating}★` : "—", icon: "⭐" },
      ];

  return { locale, t, token, stats, s, cards, formatDate, formatMoney, fmt, productTitle };
}

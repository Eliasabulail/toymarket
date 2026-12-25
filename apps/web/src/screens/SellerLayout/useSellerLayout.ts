import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { shopName } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useSellerLayout() {
  const { locale, t } = useLocale();
  const TABS = [
    { href: "/seller", label: `📊 ${t.seller.dashboard}` },
    { href: "/seller/products", label: `🧸 ${t.seller.products}` },
    { href: "/seller/orders", label: `📦 ${t.seller.orders}` },
    { href: "/seller/promotions", label: `🎟️ ${t.seller.promotions}` },
    { href: "/seller/earnings", label: `💰 ${t.seller.earningsPayouts}` },
    { href: "/seller/settings", label: `⚙️ ${t.seller.settings}` },
  ];
  const pathname = usePathname();
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const shop = useQuery({
    queryKey: queryKeys.myShop(token),
    queryFn: () => sellerAdapter.myShop(token!),
    enabled: Boolean(token && user?.roles.includes("seller")),
    retry: false,
  });

  return { locale, t, TABS, pathname, token, user, shop, shopName };
}

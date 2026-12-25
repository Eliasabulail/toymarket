import { usePathname } from "next/navigation";
import { useLocale } from "@/components/LocaleProvider";
import { useAuth } from "@/stores/auth";

export function useAccountLayout() {
  const { locale, t } = useLocale();
  const TABS = [
    { href: "/account/orders", label: `📦 ${t.account.orders}` },
    { href: "/account/wishlist", label: `❤️ ${t.account.wishlist}` },
    { href: "/account/reviews", label: `⭐ ${t.account.reviews}` },
    { href: "/account/disputes", label: `⚖️ ${t.account.disputes}` },
  ];
  const pathname = usePathname();
  const user = useAuth((s) => s.user);

  return { locale, t, TABS, pathname, user };
}

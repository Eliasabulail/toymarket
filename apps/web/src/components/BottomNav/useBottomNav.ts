import { usePathname } from "next/navigation";
import { useLocale } from "@/components/LocaleProvider";
import { useMounted } from "@/lib/use-mounted";
import { useAuth } from "@/stores/auth";
import { useCart } from "@/stores/cart";
import { NAV_HIDDEN_ROUTES } from "./BottomNav.constants";

function navHidden(pathname: string | null) {
  return pathname != null && NAV_HIDDEN_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

export function useBottomNav() {
  const pathname = usePathname();
  const mounted = useMounted();
  const { t } = useLocale();
  const count = useCart((s) => s.count());
  const user = useAuth((s) => s.user);
  const items = [
    {
      href: "/",
      label: t.common.home,
      active: pathname === "/",
      icon: "home" as const,
    },
    {
      href: "/categories",
      label: t.common.categories,
      active: pathname === "/categories" || (pathname?.startsWith("/category/") ?? false),
      icon: "categories" as const,
    },
    { href: "/chat", label: t.common.giftFinder, active: false, center: true },
    {
      href: "/cart",
      label: t.common.cart,
      active: pathname === "/cart",
      badge: mounted ? count : 0,
      icon: "cart" as const,
    },
    {
      href: mounted && user ? "/account/orders" : "/login",
      label: t.common.account,
      active: (pathname?.startsWith("/account") ?? false) || pathname === "/login",
      icon: "account" as const,
    },
  ];

  return { pathname, mounted, t, count, user, items, hidden: navHidden(pathname) };
}

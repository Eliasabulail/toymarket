import { useShallow } from "zustand/react/shallow";
import { formatMoney } from "@/lib/models/format";
import { fmt, productTitle } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { useCart } from "@/stores/cart";

export function useCartDrawer() {
  const { locale, t } = useLocale();
  const { drawerOpen, setDrawerOpen, groups, totalCents, remove, setQuantity, count } = useCart(
    useShallow((s) => ({
      items: s.items,
      drawerOpen: s.drawerOpen,
      setDrawerOpen: s.setDrawerOpen,
      groups: s.groups,
      totalCents: s.totalCents,
      remove: s.remove,
      setQuantity: s.setQuantity,
      count: s.count,
    })),
  );
  const cartGroups = groups();

  return {
    locale,
    t,
    drawerOpen,
    setDrawerOpen,
    groups,
    totalCents,
    remove,
    setQuantity,
    count,
    cartGroups,
    formatMoney,
    fmt,
    productTitle,
  };
}

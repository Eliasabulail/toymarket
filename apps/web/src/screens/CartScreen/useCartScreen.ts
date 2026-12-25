import { formatMoney } from "@/lib/models/format";
import { fmt, productTitle } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { useShallow } from "zustand/react/shallow";
import { useCart } from "@/stores/cart";

export function useCartScreen() {
  const { locale, t } = useLocale();
  const { groups, totalCents, remove, setQuantity, count, hasDigital, hasPhysical } = useCart(
    useShallow((s) => ({
      items: s.items,
      groups: s.groups,
      totalCents: s.totalCents,
      remove: s.remove,
      setQuantity: s.setQuantity,
      count: s.count,
      hasDigital: s.hasDigital,
      hasPhysical: s.hasPhysical,
    })),
  );
  const cartGroups = groups();

  return {
    locale,
    t,
    groups,
    totalCents,
    remove,
    setQuantity,
    count,
    hasDigital,
    hasPhysical,
    cartGroups,
    formatMoney,
    fmt,
    productTitle,
  };
}

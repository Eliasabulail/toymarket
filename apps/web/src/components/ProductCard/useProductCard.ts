import { discountPercent, type Product } from "@toymarket/shared";
import { formatMoney } from "@/lib/models/format";
import { ageLabel, fmt, productShopName, productTitle } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";

export function useProductCard({ product }: { product: Product }) {
  const { locale, t } = useLocale();
  const discount = discountPercent(product);
  const title = productTitle(product, locale);

  return { locale, t, discount, title, formatMoney, ageLabel, fmt, productShopName };
}

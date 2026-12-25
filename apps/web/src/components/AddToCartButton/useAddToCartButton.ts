import type { Product } from "@toymarket/shared";
import { useLocale } from "@/components/LocaleProvider";
import { useCart } from "@/stores/cart";

export function useAddToCartButton({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  const { t } = useLocale();
  const onAdd = () => add(product);
  return { t, onAdd };
}

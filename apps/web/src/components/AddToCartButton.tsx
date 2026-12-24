"use client";

import type { Product } from "@toymarket/shared";
import { useLocale } from "@/lib/locale";
import { useCart } from "@/stores/cart";

/** Interactive leaf of ProductCard. */
export function AddToCartButton({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  const { t } = useLocale();
  return (
    <button
      type="button"
      onClick={() => add(product)}
      className="mt-1 min-h-[44px] w-full rounded-full bg-blush-400 py-2 text-sm font-bold text-white shadow-soft transition hover:bg-blush-500 active:scale-[0.98] sm:min-h-0"
    >
      {t.common.addToCart}
    </button>
  );
}

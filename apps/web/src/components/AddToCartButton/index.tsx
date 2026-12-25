"use client";

import { type Product } from "@toymarket/shared";
import { styles } from "./AddToCartButton.styles";
import { useAddToCartButton } from "./useAddToCartButton";

export function AddToCartButton({ product }: { product: Product }) {
  const { t, onAdd } = useAddToCartButton({ product });
  return (
    <button type="button" onClick={onAdd} className={styles.buttonPill}>
      {t.common.addToCart}
    </button>
  );
}

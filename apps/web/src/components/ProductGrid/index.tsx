"use client";

import { type Product } from "@toymarket/shared";
import { ProductCard } from "@/components/ProductCard";
import { styles } from "./ProductGrid.styles";
import { useProductGrid } from "./useProductGrid";

export function ProductGrid({ products }: { products: Product[] }) {
  const { t } = useProductGrid();
  if (!products.length) {
    return <p className={styles.paragraphCentered}>{t.home.noProducts}</p>;
  }
  return (
    <div className={styles.containerGrid}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

"use client";

import { type Product } from "@toymarket/shared";
import { ProductCard } from "@/components/ProductCard";
import { styles } from "./ProductRow.styles";
import { useProductRow } from "./useProductRow";

export function ProductRow({ products }: { products: Product[] }) {
  const { t } = useProductRow();
  if (!products.length) {
    return <p className={styles.paragraphCentered}>{t.home.noDeals}</p>;
  }
  return (
    <div className={styles.containerGrid}>
      {products.map((p) => (
        <div key={p.id} className={styles.container}>
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  );
}

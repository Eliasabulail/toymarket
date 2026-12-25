"use client";

import { ProductForm } from "@/components/ProductForm";
import { styles } from "./EditProductScreen.styles";
import { useEditProductScreen } from "./useEditProductScreen";

export function EditProductScreen({ params }: { params: Promise<{ id: string }> }) {
  const { t, products, existing } = useEditProductScreen({ params });
  if (products.isLoading) return <p className={styles.paragraphCentered}>{t.common.loading}</p>;
  if (!existing) return <p className={styles.paragraphCentered}>{t.seller.productNotInShop}</p>;
  return (
    <div>
      <h2 className={styles.headingStrong}>{t.seller.editProduct}</h2>
      <ProductForm existing={existing} />
    </div>
  );
}

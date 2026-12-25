"use client";

import { ProductForm } from "@/components/ProductForm";
import { styles } from "./NewProductScreen.styles";
import { useNewProductScreen } from "./useNewProductScreen";

export function NewProductScreen() {
  const { t } = useNewProductScreen();
  return (
    <div>
      <h2 className={styles.headingStrong}>{t.seller.newProduct}</h2>
      <ProductForm />
    </div>
  );
}

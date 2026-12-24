"use client";

import { ProductForm } from "@/components/ProductForm";
import { useLocale } from "@/lib/locale";

export default function NewProductPage() {
  const { t } = useLocale();
  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold">{t.seller.newProduct}</h2>
      <ProductForm />
    </div>
  );
}

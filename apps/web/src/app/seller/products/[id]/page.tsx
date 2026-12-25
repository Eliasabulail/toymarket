"use client";

import { useQuery } from "@tanstack/react-query";
import { use } from "react";
import { ProductForm } from "@/components/ProductForm";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { useLocale } from "@/lib/locale";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { t } = useLocale();
  const { id } = use(params);
  const token = useAuth((s) => s.token);
  const products = useQuery({
    queryKey: queryKeys.sellerProducts(token),
    queryFn: () => sellerAdapter.sellerProducts(token!),
    enabled: Boolean(token),
  });
  const existing = products.data?.find((p) => p.id === id);
  if (products.isLoading)
    return <p className="py-10 text-center font-semibold text-plum-400">{t.common.loading}</p>;
  if (!existing)
    return <p className="py-10 text-center font-semibold text-plum-400">{t.seller.productNotInShop}</p>;
  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold">{t.seller.editProduct}</h2>
      <ProductForm existing={existing} />
    </div>
  );
}

import { useQuery } from "@tanstack/react-query";
import { use } from "react";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { useLocale } from "@/components/LocaleProvider";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useEditProductScreen({ params }: { params: Promise<{ id: string }> }) {
  const { t } = useLocale();
  const { id } = use(params);
  const token = useAuth((s) => s.token);
  const products = useQuery({
    queryKey: queryKeys.sellerProducts(token),
    queryFn: () => sellerAdapter.sellerProducts(token!),
    enabled: Boolean(token),
  });
  const existing = products.data?.find((p) => p.id === id);

  return { t, id, token, products, existing };
}

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatMoney } from "@/lib/models/format";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { fmt, productTitle } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useSellerProductsScreen() {
  const { locale, t } = useLocale();
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const products = useQuery({
    queryKey: queryKeys.sellerProducts(token),
    queryFn: () => sellerAdapter.sellerProducts(token!),
    enabled: Boolean(token),
  });
  const remove = useMutation({
    mutationFn: (id: string) => sellerAdapter.deleteProduct(token!, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.sellerProducts() }),
  });

  return { locale, t, token, queryClient, products, remove, formatMoney, fmt, productTitle };
}

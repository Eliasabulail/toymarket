import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { productTitle } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useAccountWishlistScreen() {
  const { locale, t } = useLocale();
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const wishlist = useQuery({
    queryKey: queryKeys.wishlist(token),
    queryFn: () => accountAdapter.wishlist(token!),
    enabled: Boolean(token),
  });
  const remove = useMutation({
    mutationFn: (productId: string) => accountAdapter.removeWishlist(token!, productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.wishlist() }),
  });

  return { locale, t, token, queryClient, wishlist, remove, productTitle };
}

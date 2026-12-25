import { useQuery } from "@tanstack/react-query";
import { formatDate } from "@/lib/models/format";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { useLocale } from "@/components/LocaleProvider";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useAccountReviewsScreen() {
  const { locale, t } = useLocale();
  const token = useAuth((s) => s.token);
  const reviews = useQuery({
    queryKey: queryKeys.myReviews(token),
    queryFn: () => accountAdapter.myReviews(token!),
    enabled: Boolean(token),
  });

  return { locale, t, token, reviews, formatDate };
}

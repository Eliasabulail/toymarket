import { useQuery } from "@tanstack/react-query";
import { formatDate } from "@/lib/models/format";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { fmt } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useAccountDisputesScreen() {
  const { locale, t } = useLocale();
  const token = useAuth((s) => s.token);
  const disputes = useQuery({
    queryKey: queryKeys.myDisputes(token),
    queryFn: () => accountAdapter.myDisputes(token!),
    enabled: Boolean(token),
  });

  return { locale, t, token, disputes, formatDate, fmt };
}

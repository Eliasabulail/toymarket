import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { formatDate, formatMoney } from "@/lib/models/format";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { fmt } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useSellerEarningsScreen() {
  const { locale, t } = useLocale();
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState<string | null>(null);
  const earnings = useQuery({
    queryKey: queryKeys.sellerEarnings(token),
    queryFn: () => sellerAdapter.earnings(token!),
    enabled: Boolean(token),
  });
  const request = useMutation({
    mutationFn: () => sellerAdapter.requestPayout(token!),
    onSuccess: (p) => {
      setNotice(fmt(t.seller.payoutRequested, { amount: formatMoney(p.amountCents) }));
      queryClient.invalidateQueries({ queryKey: queryKeys.sellerEarnings() });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.seller.payoutError),
  });
  const e = earnings.data!;

  return {
    locale,
    t,
    token,
    queryClient,
    notice,
    setNotice,
    earnings,
    request,
    e,
    formatDate,
    formatMoney,
    fmt,
  };
}

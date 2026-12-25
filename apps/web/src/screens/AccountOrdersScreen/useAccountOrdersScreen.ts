import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { formatDate, formatMoney } from "@/lib/models/format";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { ordersAdapter } from "@/lib/adapters/orders.adapter";
import { fmt, productTitle } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useAccountOrdersScreen() {
  const { locale, t } = useLocale();
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const [disputeFor, setDisputeFor] = useState<string | null>(null);
  const [disputeForm, setDisputeForm] = useState({ reason: "", description: "" });
  const [notice, setNotice] = useState<string | null>(null);
  const orders = useQuery({
    queryKey: queryKeys.myOrders(token),
    queryFn: () => ordersAdapter.myOrders(token!),
    enabled: Boolean(token),
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: queryKeys.myOrders() });
  const cancel = useMutation({
    mutationFn: (id: string) => ordersAdapter.cancelOrder(token!, id),
    onSuccess: () => {
      setNotice(t.account.orderCancelled);
      refresh();
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.account.cancelFailed),
  });
  const confirmReceipt = useMutation({
    mutationFn: (subId: string) => ordersAdapter.confirmReceipt(token!, subId),
    onSuccess: () => {
      setNotice(t.account.receiptConfirmed);
      refresh();
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.common.somethingWrong),
  });
  const dispute = useMutation({
    mutationFn: () => accountAdapter.createDispute(token!, { subOrderId: disputeFor, ...disputeForm }),
    onSuccess: () => {
      setNotice(t.account.disputeOpened);
      setDisputeFor(null);
      setDisputeForm({ reason: "", description: "" });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.account.disputeError),
  });

  return {
    locale,
    t,
    token,
    queryClient,
    disputeFor,
    setDisputeFor,
    disputeForm,
    setDisputeForm,
    notice,
    setNotice,
    orders,
    refresh,
    cancel,
    confirmReceipt,
    dispute,
    formatDate,
    formatMoney,
    fmt,
    productTitle,
  };
}

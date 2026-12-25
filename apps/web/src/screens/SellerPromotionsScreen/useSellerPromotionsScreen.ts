import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { fmt } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useSellerPromotionsScreen() {
  const { t } = useLocale();
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ code: "", percentOff: 10, description: "" });
  const [notice, setNotice] = useState<string | null>(null);
  const coupons = useQuery({
    queryKey: queryKeys.sellerCoupons(token),
    queryFn: () => sellerAdapter.sellerCoupons(token!),
    enabled: Boolean(token),
  });
  const create = useMutation({
    mutationFn: () => sellerAdapter.createCoupon(token!, form),
    onSuccess: (c) => {
      setNotice(fmt(t.seller.couponCreated, { code: c.code, percent: c.percentOff }));
      setForm({ code: "", percentOff: 10, description: "" });
      queryClient.invalidateQueries({ queryKey: queryKeys.sellerCoupons() });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.seller.couponError),
  });
  const remove = useMutation({
    mutationFn: (id: string) => sellerAdapter.deleteCoupon(token!, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.sellerCoupons() }),
  });

  return { t, token, queryClient, form, setForm, notice, setNotice, coupons, create, remove };
}

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { useLocale } from "@/components/LocaleProvider";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useSellerSettingsScreen() {
  const { t } = useLocale();
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const shop = useQuery({
    queryKey: queryKeys.myShop(token),
    queryFn: () => sellerAdapter.myShop(token!),
    enabled: Boolean(token),
    retry: false,
  });
  const [form, setForm] = useState({
    name: "",
    nameAr: "",
    slug: "",
    tagline: "",
    taglineAr: "",
    brandColor: "#e88ca0",
  });
  const [notice, setNotice] = useState<string | null>(null);
  useEffect(() => {
    if (shop.data) {
      setForm({
        name: shop.data.name,
        nameAr: shop.data.nameAr ?? "",
        slug: shop.data.slug,
        tagline: shop.data.tagline,
        taglineAr: shop.data.taglineAr ?? "",
        brandColor: shop.data.brandColor,
      });
    }
  }, [shop.data]);
  const save = useMutation({
    mutationFn: () => sellerAdapter.updateShop(token!, form),
    onSuccess: () => {
      setNotice(t.seller.settingsSaved);
      queryClient.invalidateQueries({ queryKey: queryKeys.myShop() });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.seller.saveFailed),
  });

  return { t, token, queryClient, shop, form, setForm, notice, setNotice, save };
}

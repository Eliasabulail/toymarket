import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { fmt, shopName, statusLabel } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useSellScreen() {
  const { locale, t } = useLocale();
  const router = useRouter();
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const [form, setForm] = useState({
    name: "",
    nameAr: "",
    slug: "",
    tagline: "",
    taglineAr: "",
    brandColor: "#e88ca0",
  });
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState(false);
  const myShop = useQuery({
    queryKey: queryKeys.myShop(token),
    queryFn: () => sellerAdapter.myShop(token!),
    enabled: Boolean(token && user?.roles.includes("seller")),
    retry: false,
  });
  const create = useMutation({
    mutationFn: () => sellerAdapter.createShop(token!, form),
    onSuccess: () => setCreated(true),
    onError: (e) => setError(e instanceof Error ? e.message : t.sell.errorGeneric),
  });

  return {
    locale,
    t,
    router,
    token,
    user,
    form,
    setForm,
    error,
    setError,
    created,
    setCreated,
    myShop,
    create,
    fmt,
    shopName,
    statusLabel,
  };
}

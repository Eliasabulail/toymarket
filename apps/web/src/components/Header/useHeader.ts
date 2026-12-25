import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { categoryName, fmt } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useMounted } from "@/lib/use-mounted";
import { useAuth } from "@/stores/auth";
import { useCart } from "@/stores/cart";

export function useHeader() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const mounted = useMounted();
  const { locale, t } = useLocale();
  const count = useCart((s) => s.count());
  const setDrawerOpen = useCart((s) => s.setDrawerOpen);
  const authUser = useAuth((s) => s.user);
  const user = mounted ? authUser : null;
  const logout = useAuth((s) => s.logout);
  const categories = useQuery({
    queryKey: queryKeys.categories(),
    queryFn: () => catalogAdapter.categories(),
  });

  return {
    router,
    q,
    setQ,
    mounted,
    locale,
    t,
    count,
    setDrawerOpen,
    authUser,
    user,
    logout,
    categories,
    categoryName,
    fmt,
  };
}

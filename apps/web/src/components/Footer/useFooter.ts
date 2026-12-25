import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { categoryName } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { queryKeys } from "@/lib/query-keys";

export function useFooter() {
  const pathname = usePathname();
  const { locale, t } = useLocale();
  const categories = useQuery({
    queryKey: queryKeys.categories(),
    queryFn: () => catalogAdapter.categories(),
  });

  return { pathname, locale, t, categories, categoryName };
}

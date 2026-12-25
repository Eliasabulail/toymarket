import { useLocale } from "@/components/LocaleProvider";

export function useProductGrid() {
  const { t } = useLocale();

  return { t };
}

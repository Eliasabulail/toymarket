import { useLocale } from "@/components/LocaleProvider";

export function useProductRow() {
  const { t } = useLocale();

  return { t };
}

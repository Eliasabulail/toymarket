import { useLocale } from "@/components/LocaleProvider";

export function useNewProductScreen() {
  const { t } = useLocale();

  return { t };
}

import { useLocale } from "@/components/LocaleProvider";

export function useLogo() {
  const { t } = useLocale();

  return { t };
}

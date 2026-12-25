import { useLocale } from "@/components/LocaleProvider";

export function useSignupFallback() {
  const { t } = useLocale();

  return { t };
}

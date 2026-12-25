import { useLocale } from "@/components/LocaleProvider";

export function useChatFallback() {
  const { t } = useLocale();

  return { t };
}

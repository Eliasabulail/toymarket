import type { Locale } from "@/lib/i18n";
import { fmt, getDict } from "@/lib/i18n";

export function useRequireLogin({ locale = "en" }: { locale?: Locale }) {
  const t = getDict(locale);

  return { t, fmt };
}

import type { Dict, Locale } from "@/lib/i18n";

export interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Dict;
  dir: "ltr" | "rtl";
}

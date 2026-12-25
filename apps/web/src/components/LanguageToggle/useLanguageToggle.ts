"use client";

import type { Locale } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";

export function useLanguageToggle() {
  const { locale, setLocale, t } = useLocale();
  const options: Locale[] = ["en", "ar"];
  return { locale, setLocale, t, options };
}

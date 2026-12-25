"use client";

import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n";
import { LocaleContext, useLocaleProvider } from "./useLocaleProvider";

export { useLocale } from "./useLocaleProvider";

export function LocaleProvider({ initialLocale, children }: { initialLocale: Locale; children: ReactNode }) {
  const { value } = useLocaleProvider({ initialLocale });
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

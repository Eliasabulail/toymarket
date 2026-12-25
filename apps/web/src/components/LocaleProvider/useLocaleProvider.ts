"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getDict, LOCALE_COOKIE, type Locale } from "@/lib/i18n";
import { LOCALE_STORAGE_KEY } from "./LocaleProvider.constants";
import type { LocaleContextValue } from "./LocaleProvider.types";

export const LocaleContext = createContext<LocaleContextValue>({
  locale: "en",
  setLocale: () => {},
  t: getDict("en"),
  dir: "ltr",
});

function applyDocumentLocale(locale: Locale) {
  document.documentElement.lang = locale;
  document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
}

/**
 * Language state: initial value comes from the cookie (server-rendered
 * <html lang/dir> matches), persisted to localStorage + cookie so both
 * client navigation and full reloads keep the choice.
 */
export function useLocaleProvider({ initialLocale }: { initialLocale: Locale }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if ((stored === "ar" || stored === "en") && stored !== initialLocale) {
      setLocaleState(stored);
      applyDocumentLocale(stored);
    } else {
      applyDocumentLocale(initialLocale);
    }
    // Only on mount: reconcile localStorage with the cookie-rendered locale.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    applyDocumentLocale(next);
    window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale,
      t: getDict(locale),
      dir: locale === "ar" ? "rtl" : "ltr",
    }),
    [locale, setLocale],
  );

  return { value };
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getDict, LOCALE_COOKIE, type Dict, type Locale } from "./i18n";

const LOCALE_STORAGE_KEY = "toymarket-locale";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Dict;
  dir: "ltr" | "rtl";
}

const LocaleContext = createContext<LocaleContextValue>({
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
export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: ReactNode;
}) {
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

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}

/** EN | عربي pill toggle used in the header. */
export function LanguageToggle({ className = "" }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();
  return (
    <div
      className={`flex shrink-0 items-center rounded-full bg-white p-1 shadow-soft ring-1 ring-blush-100 ${className}`}
      role="group"
      aria-label={t.common.language}
    >
      {(["en", "ar"] as Locale[]).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLocale(l)}
          aria-pressed={locale === l}
          className={`min-h-[36px] rounded-full px-3 text-[13px] font-bold transition ${
            locale === l ? "bg-sage-300 text-sage-900" : "text-plum-400 hover:text-plum-700"
          }`}
        >
          {l === "en" ? "EN" : "عربي"}
        </button>
      ))}
    </div>
  );
}

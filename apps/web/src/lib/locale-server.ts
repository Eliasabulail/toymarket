import { cookies } from "next/headers";
import { getDict, LOCALE_COOKIE, type Dict, type Locale } from "./i18n";

/** Server-side locale from the cookie set by LanguageToggle. */
export async function getLocale(): Promise<Locale> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return value === "ar" ? "ar" : "en";
}

export async function getServerDict(): Promise<{ locale: Locale; t: Dict }> {
  const locale = await getLocale();
  return { locale, t: getDict(locale) };
}

import { getDict, statusLabel, type Locale } from "@/lib/i18n";

export function useStatusBadge({ status, locale = "en" }: { status: string; locale?: Locale }) {
  const label = statusLabel(getDict(locale), status);
  return { label };
}

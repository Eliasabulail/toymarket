import { getDict, type Locale } from "@/lib/i18n";

export function useStars({
  rating,
  count,
  locale = "en",
}: {
  rating: number;
  count?: number;
  locale?: Locale;
}) {
  const t = getDict(locale);
  const ratingText = rating.toFixed(1);
  const countText = count != null ? count.toLocaleString() : null;
  return { t, ratingText, countText };
}

import { type Locale } from "@/lib/i18n";
import { styles } from "./Stars.styles";
import { useStars } from "./useStars";

export function Stars({ rating, count, locale = "en" }: { rating: number; count?: number; locale?: Locale }) {
  const { t, ratingText, countText } = useStars({ rating, count, locale });
  if (!rating) return <span className={styles.textStrong}>{t.common.noRatings}</span>;
  return (
    <span className={styles.textStrong2}>
      ★
      <span className={styles.text}>
        {ratingText}
        {countText != null ? <span className={styles.textStrong3}> ({countText})</span> : null}
      </span>
    </span>
  );
}

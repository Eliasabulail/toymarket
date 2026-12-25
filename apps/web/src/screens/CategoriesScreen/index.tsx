import Link from "next/link";
import { styles } from "./CategoriesScreen.styles";
import { getCategoriesScreenData } from "./useCategoriesScreen";

export async function CategoriesScreen() {
  const { locale, t, categories, categoryName, fmt, categoryDescription } = await getCategoriesScreenData();
  return (
    <div className={styles.root}>
      <h1 className={styles.headingStrong}>🧸 {t.categories.title}</h1>
      <p className={styles.paragraph}>{t.categories.subtitle}</p>

      <Link href="/search?sort=discount" className={styles.linkCard}>
        <span>⚡ {t.categories.flashDeals}</span>
        <span aria-hidden className={styles.text}>
          →
        </span>
      </Link>
      <Link href="/chat" className={styles.linkCard2}>
        <span>✨ {t.categories.giftFinderCta}</span>
        <span aria-hidden className={styles.text}>
          →
        </span>
      </Link>

      <div className={styles.containerGrid}>
        {categories.map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`} className={styles.linkCard3}>
            <span className={styles.text2}>{c.emoji}</span>
            <span className={styles.textStrong}>{categoryName(c, locale)}</span>
            {c.productsCount != null && (
              <span className={styles.textStrong2}>
                {fmt(t.common.toysCount, { count: c.productsCount.toLocaleString() })}
              </span>
            )}
            <span className={styles.text3}>{categoryDescription(c, locale)}</span>
          </Link>
        ))}
      </div>
      {categories.length === 0 && <p className={styles.paragraphCentered}>{t.categories.unavailable}</p>}
    </div>
  );
}

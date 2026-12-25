import { Listing } from "@/components/Listing";
import { styles } from "./SearchScreen.styles";
import { getSearchScreenData } from "./useSearchScreen";

export async function SearchScreen({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string; category?: string; age?: string }>;
}) {
  const { q, sort, category, age, t, fmt } = await getSearchScreenData({ searchParams });
  return (
    <div className={styles.root}>
      <h1 className={styles.headingStrong}>
        {q
          ? fmt(t.search.resultsFor, { q })
          : sort === "discount"
            ? `⚡ ${t.home.sweetDeals}`
            : t.search.title}
      </h1>
      <p className={styles.paragraph}>{t.search.subtitle}</p>
      <div className={styles.container}>
        <Listing initial={{ q, sort, category, age }} />
      </div>
    </div>
  );
}

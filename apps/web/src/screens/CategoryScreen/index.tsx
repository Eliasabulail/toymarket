import { Listing } from "@/components/Listing";
import { styles } from "./CategoryScreen.styles";
import { getCategoryScreenData } from "./useCategoryScreen";

export async function CategoryScreen({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ age?: string }>;
}) {
  const { slug, age, locale, t, category, categoryName, categoryDescription } = await getCategoryScreenData({ params, searchParams });
  return (
    <div className={styles.root}>
      <h1 className={styles.headingStrong}>
        {category ? `${category.emoji} ${categoryName(category, locale)}` : t.categories.category}
      </h1>
      {category && <p className={styles.paragraph}>{categoryDescription(category, locale)}</p>}
      <div className={styles.container}>
        <Listing initial={{ category: slug, age }} />
      </div>
    </div>
  );
}

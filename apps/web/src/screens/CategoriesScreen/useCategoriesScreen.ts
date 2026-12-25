import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { categoryName, fmt, categoryDescription } from "@/lib/i18n";
import { getServerDict } from "@/lib/locale-server";

export async function getCategoriesScreenData() {
  const { locale, t } = await getServerDict();
  const categories = await catalogAdapter.categories().catch(() => []);

  return { locale, t, categories, categoryName, fmt, categoryDescription };
}

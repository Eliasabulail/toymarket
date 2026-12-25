import { AgeBucketSchema } from "@toymarket/shared";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { categoryName, fmt, shopName, shopTagline } from "@/lib/i18n";
import { getServerDict } from "@/lib/locale-server";

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch {
    return fallback;
  }
}

export async function getHomeScreenData({ searchParams }: { searchParams: Promise<{ age?: string }> }) {
  const { age: ageParam } = await searchParams;
  const age = AgeBucketSchema.safeParse(ageParam).success ? ageParam : undefined;
  const { locale, t } = await getServerDict();
  const [categories, deals, recommended, shops] = await Promise.all([
    safe(() => catalogAdapter.categories(), []),
    safe(() => catalogAdapter.deals(12, age), []),
    safe(() => catalogAdapter.recommendations(undefined, 10, age), []),
    safe(() => catalogAdapter.shops(), []),
  ]);

  return {
    ageParam,
    age,
    locale,
    t,
    categories,
    deals,
    recommended,
    shops,
    categoryName,
    fmt,
    shopName,
    shopTagline,
  };
}

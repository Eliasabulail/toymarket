import { fmt } from "@/lib/i18n";
import { getServerDict } from "@/lib/locale-server";

export async function getSearchScreenData({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string; category?: string; age?: string }>;
}) {
  const { q, sort, category, age } = await searchParams;
  const { t } = await getServerDict();

  return { q, sort, category, age, t, fmt };
}

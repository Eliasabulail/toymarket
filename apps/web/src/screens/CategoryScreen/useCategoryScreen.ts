import type { Metadata } from "next";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { categoryName, categoryDescription } from "@/lib/i18n";
import { getServerDict } from "@/lib/locale-server";

export async function getCategoryScreenData({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ age?: string }>;
}) {
  const { slug } = await params;
  const { age } = await searchParams;
  const { locale, t } = await getServerDict();
  const category = await catalogAdapter.category(slug).catch(() => null);

  return { slug, age, locale, t, category, categoryName, categoryDescription };
}

export async function categoryMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = await catalogAdapter.category(slug).catch(() => null);
  return {
    title: category ? category.name : "Category",
    description: category?.description ?? "Browse this toy category across every ToyMarket seller.",
  };
}

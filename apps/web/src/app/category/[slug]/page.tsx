import type { Metadata } from "next";
import { Listing } from "@/components/Listing";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { categoryDescription, categoryName } from "@/lib/i18n";
import { getServerDict } from "@/lib/locale-server";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = await catalogAdapter.category(slug).catch(() => null);
  return {
    title: category ? category.name : "Category",
    description: category?.description ?? "Browse this toy category across every ToyMarket seller.",
  };
}

export default async function CategoryPage({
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
  return (
    <div className="py-6">
      <h1 className="text-2xl font-semibold sm:text-3xl">
        {category ? `${category.emoji} ${categoryName(category, locale)}` : t.categories.category}
      </h1>
      {category && <p className="mt-1 font-medium text-plum-400">{categoryDescription(category, locale)}</p>}
      <div className="mt-5">
        <Listing initial={{ category: slug, age }} />
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { categoryDescription, categoryName, fmt } from "@/lib/i18n";
import { getServerDict } from "@/lib/locale-server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse every ToyMarket toy shop by category, or let the AI Gift Finder search them all.",
};

/** Category index — the mobile bottom-nav "Categories" destination. */
export default async function CategoriesPage() {
  const { locale, t } = await getServerDict();
  const categories = await catalogAdapter.categories().catch(() => []);
  return (
    <div className="py-4 sm:py-6">
      <h1 className="text-xl font-semibold sm:text-3xl">🧸 {t.categories.title}</h1>
      <p className="mt-1 text-sm font-medium text-plum-400 sm:text-base">{t.categories.subtitle}</p>

      <Link
        href="/search?sort=discount"
        className="mt-4 flex min-h-[56px] items-center justify-between rounded-3xl bg-gradient-to-r from-blush-400 to-blush-600 px-5 py-3 font-bold text-white shadow-card transition active:scale-[0.99]"
      >
        <span>⚡ {t.categories.flashDeals}</span>
        <span aria-hidden className="rtl:-scale-x-100">
          →
        </span>
      </Link>
      <Link
        href="/chat"
        className="mt-3 flex min-h-[56px] items-center justify-between rounded-3xl bg-sage-300 px-5 py-3 font-bold text-sage-900 shadow-card transition active:scale-[0.99]"
      >
        <span>✨ {t.categories.giftFinderCta}</span>
        <span aria-hidden className="rtl:-scale-x-100">
          →
        </span>
      </Link>

      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/category/${c.slug}`}
            className="flex min-h-[128px] flex-col items-center justify-center rounded-3xl bg-white p-5 text-center shadow-card transition hover:shadow-lift active:scale-[0.98]"
          >
            <span className="text-4xl">{c.emoji}</span>
            <span className="mt-2 text-sm font-bold leading-tight text-plum-700">
              {categoryName(c, locale)}
            </span>
            {c.productsCount != null && (
              <span className="mt-1 text-xs font-bold text-blush-500">
                {fmt(t.common.toysCount, { count: c.productsCount.toLocaleString() })}
              </span>
            )}
            <span className="mt-1 line-clamp-2 text-xs font-medium text-plum-400">
              {categoryDescription(c, locale)}
            </span>
          </Link>
        ))}
      </div>
      {categories.length === 0 && (
        <p className="py-10 text-center font-semibold text-plum-400">{t.categories.unavailable}</p>
      )}
    </div>
  );
}

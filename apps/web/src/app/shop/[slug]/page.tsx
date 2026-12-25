import type { Metadata } from "next";
import Link from "next/link";
import { Listing } from "@/components/Listing";
import { Stars } from "@/components/ui";
import { formatYear } from "@/lib/models/format";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { fmt, shopName, shopTagline } from "@/lib/i18n";
import { getServerDict } from "@/lib/locale-server";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const shop = await catalogAdapter.shop(slug).catch(() => null);
  return {
    title: shop ? shop.name : "Shop",
    description: shop?.tagline ?? "A toy shop on ToyMarket.",
  };
}

export default async function ShopPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { locale, t } = await getServerDict();
  const shop = await catalogAdapter.shop(slug).catch(() => null);
  if (!shop) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-bold text-plum-700">{t.shopPage.notFound}</p>
        <p className="mt-1 font-medium text-plum-400">{t.shopPage.notFoundBody}</p>
        <Link href="/" className="mt-4 inline-block font-bold text-blush-600 hover:underline">
          ← {t.product.backToMarket}
        </Link>
      </div>
    );
  }
  return (
    <div className="py-6">
      <section className="rounded-[32px] bg-white p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-center gap-4">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-3xl font-display text-3xl font-semibold text-white"
            style={{ backgroundColor: shop.brandColor }}
          >
            {shopName(shop, locale).charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-semibold">{shopName(shop, locale)}</h1>
            <Stars rating={shop.rating} count={shop.reviewsCount} locale={locale} />
            <p className="mt-1 font-medium text-plum-400">{shopTagline(shop, locale)}</p>
            <p className="mt-1 text-sm font-semibold text-plum-300">
              {fmt(t.common.sales, { count: shop.salesCount.toLocaleString() })} ·{" "}
              {fmt(t.shopPage.toysLine, { count: shop.productsCount })} ·{" "}
              {fmt(t.shopPage.sellerSince, { year: formatYear(shop.createdAt) })}
            </p>
          </div>
          <Link
            href={`/chat?shop=${shop.slug}`}
            className="rounded-full bg-sage-300 px-5 py-3 font-bold text-sage-900 shadow-soft transition hover:bg-sage-200"
          >
            ✨ {t.shopPage.askAboutShop}
          </Link>
        </div>
      </section>
      <div className="mt-6">
        <Listing initial={{ shop: slug }} />
      </div>
    </div>
  );
}

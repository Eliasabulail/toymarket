import Link from "next/link";
import { AgeBucketSchema } from "@toymarket/shared";
import { AgeChips, AiHero, Countdown } from "@/components/HomeBits";
import { Mascot } from "@/components/Mascot";
import { ProductGrid, ProductRow } from "@/components/ProductCard";
import { Stars } from "@/components/ui";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { categoryName, fmt, shopName, shopTagline } from "@/lib/i18n";
import { getServerDict } from "@/lib/locale-server";

/** Dynamic shell + 60s fetch data cache (see catalog adapter cached reads):
 *  never serves an empty catalog baked at build time. */
export const dynamic = "force-dynamic";

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch {
    return fallback;
  }
}

const TILE_BG = [
  "bg-[#fdf3d8]",
  "bg-[#fde7ee]",
  "bg-[#fdeedd]",
  "bg-[#efe7fb]",
  "bg-[#e9e4fb]",
  "bg-[#e2f5e4]",
  "bg-[#e0eefb]",
  "bg-[#fde7ee]",
];

export default async function HomePage({ searchParams }: { searchParams: Promise<{ age?: string }> }) {
  const { age: ageParam } = await searchParams;
  const age = AgeBucketSchema.safeParse(ageParam).success ? ageParam : undefined;
  const { locale, t } = await getServerDict();
  const [categories, deals, recommended, shops] = await Promise.all([
    safe(() => catalogAdapter.categories(), []),
    safe(() => catalogAdapter.deals(12, age), []),
    safe(() => catalogAdapter.recommendations(undefined, 10, age), []),
    safe(() => catalogAdapter.shops(), []),
  ]);

  return (
    <div className="pb-4">
      <div className="pt-1">
        <AgeChips active={age} />
      </div>

      {/* Hero deal */}
      <section className="relative mt-3 overflow-hidden rounded-[32px] bg-gradient-to-br from-[#ffe0ec] to-[#fff1d6] px-5 py-6 shadow-lift sm:px-10 sm:py-12">
        <div className="absolute -top-16 end-10 h-44 w-44 rounded-full bg-white/40" aria-hidden />
        <div className="absolute -bottom-10 start-32 h-24 w-24 rounded-full bg-sage-300/30" aria-hidden />
        <span className="absolute end-5 top-5 z-[2] rounded-full bg-white px-3.5 py-2 text-[12.5px] font-bold text-blush-600 shadow-soft">
          {t.home.heroDeal}
        </span>
        <div className="relative z-[2] max-w-xl">
          <p className="text-[11.5px] font-bold uppercase tracking-[1.8px] text-blush-600">
            {t.home.heroKicker}
          </p>
          <h1 className="mt-2 max-w-[320px] text-[26px] font-semibold leading-tight sm:max-w-none sm:text-4xl">
            {t.home.heroTitle}
          </h1>
          <p className="mt-2 max-w-[300px] text-sm font-semibold text-plum-500 sm:max-w-md sm:text-base">
            {t.home.heroBody}
          </p>
          <Link
            href="/?age=0-2"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-blush-400 px-5 text-sm font-bold text-white shadow-soft transition hover:bg-blush-500 active:scale-95"
          >
            {t.home.heroCta}
          </Link>
        </div>
        <Mascot className="absolute end-4 top-16 z-[1] h-16 w-16 opacity-95 sm:bottom-6 sm:end-10 sm:top-auto sm:h-44 sm:w-44 sm:opacity-100" />
        <AiHero />
      </section>

      {/* Categories */}
      <section className="mt-6 sm:mt-8">
        <div className="mb-3 flex items-baseline">
          <h2 className="text-xl font-semibold">{t.home.browseByPlay}</h2>
          <Link href="/categories" className="ms-auto text-sm font-bold text-blush-500 hover:text-blush-600">
            {t.common.seeAll}
          </Link>
        </div>
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-8">
          {categories.slice(0, 8).map((c, i) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="rounded-[22px] bg-white px-1.5 py-3 text-center shadow-card transition hover:shadow-lift active:scale-[0.98]"
            >
              <span
                className={`mx-2 flex h-10 items-center justify-center rounded-[18px] text-2xl ${TILE_BG[i % TILE_BG.length]}`}
              >
                {c.emoji}
              </span>
              <span className="mt-1.5 block min-h-[2.2em] px-0.5 text-[12px] font-bold leading-tight text-plum-600">
                {categoryName(c, locale)}
              </span>
              {c.productsCount != null && (
                <span className="block text-[10.5px] font-semibold text-plum-300">
                  {fmt(t.common.toysCount, { count: c.productsCount.toLocaleString() })}
                </span>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Sweet deals */}
      <section className="mt-7 sm:mt-10">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <h2 className="text-xl font-semibold">{t.home.sweetDeals}</h2>
          <span className="ms-auto flex items-center gap-3">
            <Countdown />
            <Link
              href="/search?sort=discount"
              className="hidden text-sm font-bold text-blush-500 hover:text-blush-600 sm:inline"
            >
              {t.home.seeAllDeals}
            </Link>
          </span>
        </div>
        <ProductRow products={deals} />
      </section>

      {/* Trust strip */}
      <section className="mt-6 grid grid-cols-3 gap-3">
        {[
          { icon: "🛡️", title: t.home.trustSafe, sub: t.home.trustSafeSub },
          { icon: "💵", title: t.home.trustCod, sub: t.home.trustCodSub },
          { icon: "🚚", title: t.home.trustReturns, sub: t.home.trustReturnsSub },
        ].map((item) => (
          <div key={item.title} className="rounded-[22px] bg-white px-2 py-4 text-center shadow-card">
            <div className="text-[22px]">{item.icon}</div>
            <p className="mt-1.5 text-xs font-bold text-plum-600 sm:text-sm">{item.title}</p>
            <p className="mt-0.5 text-[10.5px] font-semibold text-plum-300 sm:text-xs">{item.sub}</p>
          </div>
        ))}
      </section>

      {/* Parent favourites */}
      <section className="mt-7 sm:mt-10">
        <div className="mb-3 flex items-baseline gap-3">
          <h2 className="text-xl font-semibold">{t.home.parentFavourites}</h2>
          <span className="hidden text-sm font-medium text-plum-400 sm:inline">{t.home.favouritesNote}</span>
          <Link href="/search" className="ms-auto text-sm font-bold text-blush-500 hover:text-blush-600">
            {t.common.seeAll}
          </Link>
        </div>
        <ProductGrid products={recommended} />
      </section>

      {/* Shops */}
      <section className="mt-7 sm:mt-10">
        <h2 className="mb-3 text-xl font-semibold">🏪 {t.home.topSellers}</h2>
        <div className="no-scrollbar -mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-6 px-6 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {shops.map((shop) => (
            <Link
              key={shop.id}
              href={`/shop/${shop.slug}`}
              className="w-[72%] max-w-[280px] shrink-0 snap-start rounded-3xl bg-white p-5 shadow-card transition hover:shadow-lift sm:w-auto sm:max-w-none"
            >
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl font-display text-xl font-semibold text-white"
                style={{ backgroundColor: shop.brandColor }}
              >
                {shopName(shop, locale).charAt(0)}
              </div>
              <p className="mt-3 font-bold text-plum-700">{shopName(shop, locale)}</p>
              <Stars rating={shop.rating} count={shop.reviewsCount} locale={locale} />
              <p className="mt-1 line-clamp-2 text-sm font-medium text-plum-400">
                {shopTagline(shop, locale)}
              </p>
              <p className="mt-2 text-xs font-semibold text-plum-300">
                {fmt(t.common.sales, { count: shop.salesCount.toLocaleString() })}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Sell CTA */}
      <section className="mt-8 rounded-[32px] bg-gradient-to-br from-sage-100 to-blush-100 px-6 py-8 text-center shadow-card sm:mt-12 sm:px-10 sm:py-10">
        <Mascot className="mx-auto h-16 w-16" />
        <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">{t.home.sellTitle}</h2>
        <p className="mx-auto mt-2 max-w-xl font-medium text-plum-500">{t.home.sellBody}</p>
        <Link
          href="/sell"
          className="mt-5 inline-flex min-h-[48px] items-center rounded-full bg-blush-400 px-7 font-bold text-white shadow-soft transition hover:bg-blush-500"
        >
          {t.home.sellCta}
        </Link>
      </section>
    </div>
  );
}

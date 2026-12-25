import Link from "next/link";
import { AgeChips } from "@/components/AgeChips";
import { AiHero } from "@/components/AiHero";
import { Countdown } from "@/components/Countdown";
import { Mascot } from "@/components/Mascot";
import { ProductGrid } from "@/components/ProductGrid";
import { ProductRow } from "@/components/ProductRow";
import { Stars } from "@/components/Stars";
import { TILE_BG } from "./HomeScreen.constants";
import { styles } from "./HomeScreen.styles";
import { getHomeScreenData } from "./useHomeScreen";

export async function HomeScreen({ searchParams }: { searchParams: Promise<{ age?: string }> }) {
  const { age, locale, t, categories, deals, recommended, shops, categoryName, fmt, shopName, shopTagline } =
    await getHomeScreenData({ searchParams });
  return (
    <div className={styles.root}>
      <div className={styles.container}>
        <AgeChips active={age} />
      </div>

      {/* Hero deal */}
      <section className={styles.sectionScroll}>
        <div className={styles.containerOverlay} aria-hidden />
        <div className={styles.containerOverlay2} aria-hidden />
        <span className={styles.textPill}>{t.home.heroDeal}</span>
        <div className={styles.container2}>
          <p className={styles.paragraphStrong}>{t.home.heroKicker}</p>
          <h1 className={styles.headingStrong}>{t.home.heroTitle}</h1>
          <p className={styles.paragraphStrong2}>{t.home.heroBody}</p>
          <Link href="/?age=0-2" className={styles.linkPill}>
            {t.home.heroCta}
          </Link>
        </div>
        <Mascot className={styles.mascotOverlay} />
        <AiHero />
      </section>

      {/* Categories */}
      <section className={styles.section}>
        <div className={styles.containerRow}>
          <h2 className={styles.headingStrong2}>{t.home.browseByPlay}</h2>
          <Link href="/categories" className={styles.linkStrong}>
            {t.common.seeAll}
          </Link>
        </div>
        <div className={styles.containerGrid}>
          {categories.slice(0, 8).map((c, i) => (
            <Link key={c.slug} href={`/category/${c.slug}`} className={styles.linkCard}>
              <span className={`${styles.textRow}${TILE_BG[i % TILE_BG.length]}`}>{c.emoji}</span>
              <span className={styles.textStrong}>{categoryName(c, locale)}</span>
              {c.productsCount != null && (
                <span className={styles.textStrong2}>
                  {fmt(t.common.toysCount, { count: c.productsCount.toLocaleString() })}
                </span>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Sweet deals */}
      <section className={styles.section2}>
        <div className={styles.containerRow2}>
          <h2 className={styles.headingStrong2}>{t.home.sweetDeals}</h2>
          <span className={styles.textRow2}>
            <Countdown />
            <Link href="/search?sort=discount" className={styles.linkStrong2}>
              {t.home.seeAllDeals}
            </Link>
          </span>
        </div>
        <ProductRow products={deals} />
      </section>

      {/* Trust strip */}
      <section className={styles.sectionGrid}>
        {[
          { icon: "🛡️", title: t.home.trustSafe, sub: t.home.trustSafeSub },
          { icon: "💵", title: t.home.trustCod, sub: t.home.trustCodSub },
          { icon: "🚚", title: t.home.trustReturns, sub: t.home.trustReturnsSub },
        ].map((item) => (
          <div key={item.title} className={styles.containerCard}>
            <div className={styles.container3}>{item.icon}</div>
            <p className={styles.paragraphStrong3}>{item.title}</p>
            <p className={styles.paragraphStrong4}>{item.sub}</p>
          </div>
        ))}
      </section>

      {/* Parent favourites */}
      <section className={styles.section2}>
        <div className={styles.containerRow3}>
          <h2 className={styles.headingStrong2}>{t.home.parentFavourites}</h2>
          <span className={styles.text}>{t.home.favouritesNote}</span>
          <Link href="/search" className={styles.linkStrong}>
            {t.common.seeAll}
          </Link>
        </div>
        <ProductGrid products={recommended} />
      </section>

      {/* Shops */}
      <section className={styles.section2}>
        <h2 className={styles.headingStrong3}>🏪 {t.home.topSellers}</h2>
        <div className={styles.containerGrid2}>
          {shops.map((shop) => (
            <Link key={shop.id} href={`/shop/${shop.slug}`} className={styles.linkCard2}>
              <div className={styles.containerRow4} style={{ backgroundColor: shop.brandColor }}>
                {shopName(shop, locale).charAt(0)}
              </div>
              <p className={styles.paragraphStrong5}>{shopName(shop, locale)}</p>
              <Stars rating={shop.rating} count={shop.reviewsCount} locale={locale} />
              <p className={styles.paragraph}>{shopTagline(shop, locale)}</p>
              <p className={styles.paragraphStrong6}>
                {fmt(t.common.sales, { count: shop.salesCount.toLocaleString() })}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Sell CTA */}
      <section className={styles.sectionCard}>
        <Mascot className={styles.mascot} />
        <h2 className={styles.headingStrong4}>{t.home.sellTitle}</h2>
        <p className={styles.paragraph2}>{t.home.sellBody}</p>
        <Link href="/sell" className={styles.linkPill2}>
          {t.home.sellCta}
        </Link>
      </section>
    </div>
  );
}

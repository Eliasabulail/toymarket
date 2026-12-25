import Link from "next/link";
import { Listing } from "@/components/Listing";
import { Stars } from "@/components/Stars";
import { styles } from "./ShopScreen.styles";
import { getShopScreenData } from "./useShopScreen";

export async function ShopScreen({ params }: { params: Promise<{ slug: string }> }) {
  const { slug, locale, t, shop, formatYear, fmt, shopName, shopTagline } = await getShopScreenData({ params });
  if (!shop) {
    return (
      <div className={styles.rootCentered}>
        <p className={styles.paragraphStrong}>{t.shopPage.notFound}</p>
        <p className={styles.paragraph}>{t.shopPage.notFoundBody}</p>
        <Link href="/" className={styles.linkStrong}>
          ← {t.product.backToMarket}
        </Link>
      </div>
    );
  }
  return (
    <div className={styles.container}>
      <section className={styles.sectionCard}>
        <div className={styles.containerRow}>
          <div className={styles.containerRow2} style={{ backgroundColor: shop.brandColor }}>
            {shopName(shop, locale).charAt(0)}
          </div>
          <div className={styles.containerRow3}>
            <h1 className={styles.headingStrong}>{shopName(shop, locale)}</h1>
            <Stars rating={shop.rating} count={shop.reviewsCount} locale={locale} />
            <p className={styles.paragraph}>{shopTagline(shop, locale)}</p>
            <p className={styles.paragraphStrong2}>
              {fmt(t.common.sales, { count: shop.salesCount.toLocaleString() })} ·{" "}
              {fmt(t.shopPage.toysLine, { count: shop.productsCount })} ·{" "}
              {fmt(t.shopPage.sellerSince, { year: formatYear(shop.createdAt) })}
            </p>
          </div>
          <Link href={`/chat?shop=${shop.slug}`} className={styles.linkPill}>
            ✨ {t.shopPage.askAboutShop}
          </Link>
        </div>
      </section>
      <div className={styles.container2}>
        <Listing initial={{ shop: slug }} />
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { type Product } from "@toymarket/shared";
import { AddToCartButton } from "@/components/AddToCartButton";
import { ProductImage } from "@/components/ProductImage";
import { Stars } from "@/components/Stars";
import { WishlistHeart } from "@/components/WishlistHeart";
import { styles } from "./ProductCard.styles";
import { useProductCard } from "./useProductCard";

export function ProductCard({ product }: { product: Product }) {
  const { locale, t, discount, title, formatMoney, ageLabel, fmt, productShopName } = useProductCard({
    product,
  });
  return (
    <article className={styles.rootCard}>
      <div className={styles.container}>
        <Link href={`/product/${product.slug}`} className={styles.link} aria-label={title}>
          <ProductImage
            imageUrl={product.imageUrl}
            gradient={product.gradient}
            emoji={product.emoji}
            alt={title}
            className={styles.productImage}
            emojiClassName={styles.productImage2}
          />
        </Link>
        {discount && <span className={styles.textPill}>−{discount}%</span>}
        <span className={styles.textPill2}>{ageLabel(t, product)}</span>
        <WishlistHeart productId={product.id} />
      </div>
      <div className={styles.containerRow}>
        <Link href={`/product/${product.slug}`} className={styles.linkStrong}>
          {title}
        </Link>
        <div className={styles.containerRow2}>
          <Stars rating={product.rating} locale={locale} />
          <span className={styles.textStrong}>
            · {fmt(t.common.sold, { count: product.soldCount.toLocaleString() })}
          </span>
        </div>
        <div className={styles.containerRow3}>
          <span className={styles.textStrong2}>{formatMoney(product.priceCents)}</span>
          {product.compareAtCents && (
            <span className={styles.textStrong3}>{formatMoney(product.compareAtCents)}</span>
          )}
        </div>
        <div className={styles.containerRow4}>
          <Link href={`/shop/${product.shopSlug}`} className={styles.link2}>
            {productShopName(product, locale)}
          </Link>
          {product.isDigital ? (
            <span className={styles.textPill3}>⚡ {t.common.instant}</span>
          ) : (
            <>
              <span className={styles.textPill3}>{t.common.cod}</span>
              {product.freeShipping && <span className={styles.textPill4}>{t.common.freeShip}</span>}
            </>
          )}
          {product.safetyBadge && <span className={styles.textPill5}>🛡️ {product.safetyBadge}</span>}
        </div>
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}

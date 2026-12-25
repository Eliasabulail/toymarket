"use client";

import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { ProductImage } from "@/components/ProductImage";
import { StatusBadge } from "@/components/StatusBadge";
import { styles } from "./SellerProductsScreen.styles";
import { useSellerProductsScreen } from "./useSellerProductsScreen";

export function SellerProductsScreen() {
  const { locale, t, products, remove, formatMoney, fmt, productTitle } = useSellerProductsScreen();
  return (
    <div>
      <div className={styles.rootRow}>
        <h2 className={styles.headingStrong}>{t.seller.yourProducts}</h2>
        <Link href="/seller/products/new" className={styles.linkPill}>
          + {t.seller.addProductAi}
        </Link>
      </div>
      {products.isLoading && <p className={styles.paragraphCentered}>{t.common.loading}</p>}
      {products.data?.length === 0 && (
        <EmptyState emoji="🧸" title={t.seller.noProducts}>
          <p>{t.seller.noProductsBody}</p>
        </EmptyState>
      )}
      <div className={styles.container}>
        {(products.data ?? []).map((p) => (
          <article key={p.id} className={styles.cardCard}>
            <ProductImage
              imageUrl={p.imageUrl}
              gradient={p.gradient}
              emoji={p.emoji}
              alt={productTitle(p, locale)}
              className={styles.productImage}
              emojiClassName={styles.productImage2}
            />
            <div className={styles.containerRow}>
              <Link href={`/product/${p.slug}`} className={styles.linkStrong}>
                {productTitle(p, locale)}
              </Link>
              <p className={styles.paragraph}>
                {p.categorySlug.replaceAll("-", " ")} ·{" "}
                {p.isDigital ? `⚡ ${t.product.digitalDownload}` : `📦 ${t.product.physicalProduct}`} ·{" "}
                {fmt(t.common.sold, { count: p.soldCount.toLocaleString() })} ·{" "}
                {fmt(t.common.inStock, { count: p.stock })} · ★ {p.rating || "—"}
              </p>
            </div>
            <div className={styles.container2}>
              <p className={styles.paragraphStrong}>{formatMoney(p.priceCents)}</p>
              {p.compareAtCents && <p className={styles.paragraph2}>{formatMoney(p.compareAtCents)}</p>}
            </div>
            <StatusBadge status={p.status} locale={locale} />
            <div className={styles.containerRow2}>
              <Link href={`/seller/products/${p.id}`} className={styles.linkPill2}>
                {t.common.edit}
              </Link>
              <button
                onClick={() => {
                  if (confirm(`${t.seller.confirmDelete} "${productTitle(p, locale)}"`)) remove.mutate(p.id);
                }}
                className={styles.buttonPill}
              >
                {t.common.delete}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

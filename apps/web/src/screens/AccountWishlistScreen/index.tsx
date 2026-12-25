"use client";

import Link from "next/link";
import { ProductGrid } from "@/components/ProductGrid";
import { EmptyState } from "@/components/EmptyState";
import { styles } from "./AccountWishlistScreen.styles";
import { useAccountWishlistScreen } from "./useAccountWishlistScreen";

export function AccountWishlistScreen() {
  const { locale, t, wishlist, remove, productTitle } = useAccountWishlistScreen();
  if (wishlist.isLoading) return <p className={styles.paragraphCentered}>{t.common.loading}</p>;
  if (!wishlist.data?.length) {
    return (
      <EmptyState emoji="❤️" title={t.account.noWishlist}>
        <p>{t.account.noWishlistBody}</p>
        <Link href="/" className={styles.linkPill}>
          {t.account.discover}
        </Link>
      </EmptyState>
    );
  }
  return (
    <div>
      <ProductGrid products={wishlist.data} />
      <div className={styles.containerRow}>
        {wishlist.data.map((p) => (
          <button key={p.id} onClick={() => remove.mutate(p.id)} className={styles.buttonPill}>
            ✕ {t.account.removeFromWishlist} {productTitle(p, locale).slice(0, 32)}…
          </button>
        ))}
      </div>
    </div>
  );
}

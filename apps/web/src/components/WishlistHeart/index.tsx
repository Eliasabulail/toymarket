"use client";

import { styles } from "./WishlistHeart.styles";
import { useWishlistHeart } from "./useWishlistHeart";

export function WishlistHeart({ productId }: { productId: string }) {
  const { t, saved, toggleSaved } = useWishlistHeart({ productId });
  return (
    <button
      type="button"
      aria-label={t.common.addToWishlist}
      aria-pressed={saved}
      onClick={toggleSaved}
      className={`${styles.buttonCard}${saved ? styles.button : styles.button2}`}
    >
      <svg
        viewBox="0 0 24 24"
        className={styles.icon}
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6 3.5 6.9 5.6 5 8 5c1.6 0 3.1.8 4 2.1C12.9 5.8 14.4 5 16 5c2.4 0 4.5 1.9 4.5 4.6 0 3.7-3.5 6.9-8.5 10.9z" />
      </svg>
    </button>
  );
}

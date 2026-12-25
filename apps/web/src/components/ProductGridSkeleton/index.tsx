"use client";

import { styles } from "./ProductGridSkeleton.styles";
import { useProductGridSkeleton } from "./useProductGridSkeleton";

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  const { items } = useProductGridSkeleton({ count });
  return (
    <div className={styles.rootGrid} aria-hidden>
      {items.map((i) => (
        <div key={i} className={styles.containerCard}>
          <div className={styles.container} />
          <div className={styles.container2}>
            <div className={styles.container3} />
            <div className={styles.container4} />
            <div className={styles.container5} />
            <div className={styles.container6} />
          </div>
        </div>
      ))}
    </div>
  );
}

"use client";

import { type SubOrder } from "@toymarket/shared";
import { styles } from "./OrderProgress.styles";
import { useOrderProgress } from "./useOrderProgress";

export function OrderProgress({ sub }: { sub: SubOrder }) {
  const { t, steps, idx, statusLabel } = useOrderProgress({ sub });
  if (idx === -1) return null;
  return (
    <div className={styles.rootRow}>
      {steps.map((step, i) => (
        <div key={step} className={styles.containerRow}>
          <div className={`${styles.containerRow2}${i <= idx ? styles.container : styles.container2}`} />
        </div>
      ))}
      <span className={styles.textStrong}>{statusLabel(t, sub.status)}</span>
    </div>
  );
}

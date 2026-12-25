"use client";

import Link from "next/link";
import { AGE_BUCKETS } from "@toymarket/shared";
import { chipClassName, styles } from "./AgeChips.styles";
import { useAgeChips } from "./useAgeChips";

export function AgeChips({ active }: { active?: string }) {
  const { t, fmt } = useAgeChips({ active });
  return (
    <div className={styles.rootRow}>
      <Link href="/" className={chipClassName(!active)} aria-current={!active ? "page" : undefined}>
        {t.common.allAges}
      </Link>
      {AGE_BUCKETS.map((bucket) => (
        <Link
          key={bucket}
          href={`/?age=${bucket}`}
          className={chipClassName(active === bucket)}
          aria-current={active === bucket ? "page" : undefined}
        >
          {fmt(t.common.years, { range: bucket.replace("-", "–") })}
        </Link>
      ))}
    </div>
  );
}

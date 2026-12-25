"use client";

import Link from "next/link";
import { Mascot } from "@/components/Mascot";
import { styles } from "./Logo.styles";
import { useLogo } from "./useLogo";

export function Logo() {
  const { t } = useLogo();
  return (
    <Link href="/" className={styles.linkRow} aria-label={`${t.common.brand} — ${t.common.home}`}>
      <span>
        <span className={styles.textStrong}>
          Toy<span className={styles.text}>Market</span>
        </span>
        <span className={styles.textStrong2}>{t.common.tagline}</span>
      </span>
      <Mascot className={styles.mascot} />
    </Link>
  );
}

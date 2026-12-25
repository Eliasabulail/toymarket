"use client";

import Link from "next/link";
import { BottomNavIcon } from "@/components/BottomNavIcon";
import { SparkleIcon } from "@/components/SparkleIcon";
import { styles } from "./BottomNav.styles";
import { useBottomNav } from "./useBottomNav";

export function BottomNav() {
  const { t, items, hidden } = useBottomNav();
  if (hidden) return null;
  return (
    <nav
      aria-label={t.common.primaryNav}
      className={styles.rootOverlay}
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className={styles.containerGrid}>
        {items.map((item) =>
          item.center ? (
            <Link key={item.label} href={item.href} aria-label={t.chat.title} className={styles.linkRow}>
              <span className={styles.textRow}>
                <SparkleIcon className={styles.icon} />
              </span>
              <span className={styles.textStrong}>{item.label}</span>
            </Link>
          ) : (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`${styles.linkRow2}${item.active ? styles.link : styles.link2}`}
            >
              <span className={styles.text}>
                {item.icon ? <BottomNavIcon name={item.icon} /> : null}
                {item.badge != null && item.badge > 0 && (
                  <span className={styles.textPill}>{item.badge > 99 ? "99+" : item.badge}</span>
                )}
              </span>
              <span className={styles.textStrong2}>{item.label}</span>
              {item.active && <span className={styles.text2} />}
            </Link>
          ),
        )}
      </div>
    </nav>
  );
}

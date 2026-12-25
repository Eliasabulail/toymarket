"use client";

import { styles } from "./Countdown.styles";
import { useCountdown } from "./useCountdown";

export function Countdown() {
  const { t, left, fmt } = useCountdown();
  return <span className={styles.textPill}>⚡ {fmt(t.common.endsIn, { time: left || "--:--:--" })}</span>;
}

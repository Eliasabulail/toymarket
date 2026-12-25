import type { Locale } from "@/lib/i18n";
import { STATUS_STYLES, styles } from "./StatusBadge.styles";
import { useStatusBadge } from "./useStatusBadge";

export function StatusBadge({ status, locale = "en" }: { status: string; locale?: Locale }) {
  const { label } = useStatusBadge({ status, locale });
  return <span className={`${styles.badge}${STATUS_STYLES[status] ?? styles.fallback}`}>{label}</span>;
}

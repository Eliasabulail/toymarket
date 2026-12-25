import Link from "next/link";
import { type Locale } from "@/lib/i18n";
import { EmptyState } from "@/components/EmptyState";
import { styles } from "./RequireLogin.styles";
import { useRequireLogin } from "./useRequireLogin";

export function RequireLogin({ what, locale = "en" }: { what: string; locale?: Locale }) {
  const { t, fmt } = useRequireLogin({ locale });
  return (
    <EmptyState emoji="🧸" title={fmt(t.common.requireLoginTitle, { what })}>
      <p>{t.common.requireLoginBody}</p>
      <div className={styles.rootRow}>
        <Link href="/login" className={styles.linkPill}>
          {t.common.login}
        </Link>
        <Link href="/signup" className={styles.linkPill2}>
          {t.common.signup}
        </Link>
      </div>
    </EmptyState>
  );
}

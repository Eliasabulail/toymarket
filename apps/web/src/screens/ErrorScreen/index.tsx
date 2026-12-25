"use client";

import Link from "next/link";
import { Mascot } from "@/components/Mascot";
import { styles } from "./ErrorScreen.styles";
import { useErrorScreen } from "./useErrorScreen";

export function ErrorScreen({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useErrorScreen({ error });
  return (
    <section className={styles.rootCentered}>
      <Mascot className={styles.mascot} />
      <h1 className={styles.headingStrong}>{t.common.somethingWrong}</h1>
      <p className={styles.paragraph}>{t.common.errorBody}</p>
      <div className={styles.containerRow}>
        <button type="button" onClick={reset} className={styles.buttonPill}>
          {t.common.tryAgain}
        </button>
        <Link href="/" className={styles.linkPill}>
          {t.common.backHome}
        </Link>
      </div>
    </section>
  );
}

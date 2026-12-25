import Link from "next/link";
import { Mascot } from "@/components/Mascot";
import { styles } from "./NotFoundScreen.styles";
import { getNotFoundScreenData } from "./useNotFoundScreen";

export async function NotFoundScreen() {
  const { t } = await getNotFoundScreenData();
  return (
    <section className={styles.rootCentered}>
      <Mascot className={styles.mascot} />
      <h1 className={styles.headingStrong}>{t.common.notFoundTitle}</h1>
      <p className={styles.paragraph}>{t.common.notFoundBody}</p>
      <div className={styles.containerRow}>
        <Link href="/" className={styles.linkPill}>
          {t.common.backHome}
        </Link>
        <Link href="/chat" className={styles.linkPill2}>
          ✨ {t.common.giftFinder}
        </Link>
      </div>
    </section>
  );
}

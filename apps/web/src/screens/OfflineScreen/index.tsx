import { Mascot } from "@/components/Mascot";
import { styles } from "./OfflineScreen.styles";
import { getOfflineScreenData } from "./useOfflineScreen";

export async function OfflineScreen() {
  const { t } = await getOfflineScreenData();
  return (
    <section className={styles.rootCentered}>
      <Mascot className={styles.mascot} />
      <h1 className={styles.headingStrong}>{t.common.offlineTitle}</h1>
      <p className={styles.paragraph}>{t.common.offlineBody}</p>
    </section>
  );
}

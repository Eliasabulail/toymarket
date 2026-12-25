"use client";

import { styles } from "./InstallPrompt.styles";
import { useInstallPrompt } from "./useInstallPrompt";

export function InstallPrompt() {
  const { t, deferred, setDeferred, dismissed, setDismissed } = useInstallPrompt();
  if (!deferred || dismissed) return null;
  return (
    <div className={styles.rootRow}>
      <p className={styles.paragraphRow}>{t.common.installPrompt}</p>
      <button
        className={styles.buttonPill}
        onClick={async () => {
          await deferred.prompt();
          await deferred.userChoice;
          setDeferred(null);
        }}
      >
        {t.common.install}
      </button>
      <button aria-label={t.common.dismiss} onClick={() => setDismissed(true)} className={styles.buttonRow}>
        ×
      </button>
    </div>
  );
}

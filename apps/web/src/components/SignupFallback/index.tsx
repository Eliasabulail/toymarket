"use client";

import { styles } from "./SignupFallback.styles";
import { useSignupFallback } from "./useSignupFallback";

export function SignupFallback() {
  const { t } = useSignupFallback();
  return <p className={styles.paragraphCentered}>{t.common.loading}</p>;
}

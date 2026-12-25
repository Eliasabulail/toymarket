"use client";

import { styles } from "./ChatFallback.styles";
import { useChatFallback } from "./useChatFallback";

export function ChatFallback() {
  const { t } = useChatFallback();
  return <p className={styles.paragraphCentered}>{t.chat.loadingAssistant}</p>;
}

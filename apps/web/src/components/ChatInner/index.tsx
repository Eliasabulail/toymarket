"use client";

import { ChatPanel } from "@/components/ChatPanel";
import { styles } from "./ChatInner.styles";
import { useChatInner } from "./useChatInner";

export function ChatInner() {
  const { t, shop, fmt } = useChatInner();
  return (
    <div className={styles.rootRow}>
      <h1 className={styles.headingStrong}>✨ {t.chat.title}</h1>
      <p className={styles.paragraph}>{shop ? fmt(t.chat.browsingShop, { shop }) : t.chat.subtitle}</p>
      <div className={styles.containerCard}>
        <ChatPanel shopSlug={shop} compact />
      </div>
    </div>
  );
}

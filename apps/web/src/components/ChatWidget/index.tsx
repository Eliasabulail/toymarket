"use client";

import { SparkleIcon } from "@/components/SparkleIcon";
import { ChatPanel } from "@/components/ChatPanel";
import { styles } from "./ChatWidget.styles";
import { useChatWidget } from "./useChatWidget";

export function ChatWidget() {
  const { open, setOpen, pathname, t } = useChatWidget();
  if (pathname === "/chat") return null;
  return (
    <>
      <button onClick={() => setOpen(true)} className={styles.buttonPill}>
        <SparkleIcon className={styles.icon} /> {t.common.giftFinder}
      </button>
      {open && (
        <div className={styles.containerRow} onClick={() => setOpen(false)}>
          <div className={styles.containerRow2} onClick={(e) => e.stopPropagation()}>
            <div className={styles.containerRow3}>
              <h2 className={styles.headingRow}>
                <SparkleIcon className={styles.icon2} /> {t.chat.title}
              </h2>
              <button
                onClick={() => setOpen(false)}
                className={styles.buttonRow}
                aria-label={t.chat.closeChat}
              >
                ×
              </button>
            </div>
            <ChatPanel compact />
          </div>
        </div>
      )}
    </>
  );
}

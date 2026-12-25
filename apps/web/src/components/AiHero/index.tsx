"use client";

import Link from "next/link";
import { SparkleIcon } from "@/components/SparkleIcon";
import { styles } from "./AiHero.styles";
import { useAiHero } from "./useAiHero";

export function AiHero() {
  const { router, t, q, setQ } = useAiHero();
  return (
    <div className={styles.root}>
      <form
        className={styles.formCard}
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/chat${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
        }}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          enterKeyHint="send"
          placeholder={t.home.aiPlaceholder}
          aria-label={t.chat.title}
          className={styles.inputRow}
        />
        <button className={styles.buttonPill}>
          <SparkleIcon className={styles.icon} /> {t.home.aiAsk}
        </button>
      </form>
      <div className={styles.containerRow}>
        {t.home.prompts.map((p) => (
          <Link key={p} href={`/chat?q=${encodeURIComponent(p)}`} className={styles.linkPill}>
            {p}
          </Link>
        ))}
      </div>
    </div>
  );
}

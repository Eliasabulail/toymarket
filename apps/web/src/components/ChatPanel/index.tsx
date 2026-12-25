"use client";

import Link from "next/link";
import { ProductImage } from "@/components/ProductImage";
import { Stars } from "@/components/Stars";
import { styles } from "./ChatPanel.styles";
import { useChatPanel } from "./useChatPanel";

export function ChatPanel({ shopSlug, compact = false }: { shopSlug?: string; compact?: boolean }) {
  const {
    locale,
    t,
    messages,
    input,
    setInput,
    busy,
    bottomRef,
    send,
    formatMoney,
    ageLabel,
    productShopName,
    productTitle,
    addToCart,
  } = useChatPanel({ shopSlug });
  return (
    <div className={`${styles.rootRow}${compact ? styles.root : ""}`}>
      <div className={`${styles.containerScroll}${compact ? styles.containerRow : styles.container}`}>
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? styles.containerRow2 : styles.containerRow3}>
            <div className={`${styles.container2}${m.role === styles.container3 ? "" : styles.container4}`}>
              <div
                className={`${styles.container5}${
                  m.role === styles.container3 ? styles.container6 : styles.containerCard
                }`}
              >
                {m.content || (busy && i === messages.length - 1 ? t.chat.searching : "")}
              </div>
              {m.products && m.products.length > 0 && (
                <div className={styles.containerGrid}>
                  {m.products.map((p) => (
                    <div key={p.id} className={styles.containerCard2}>
                      <Link href={`/product/${p.slug}`} className={styles.link}>
                        <ProductImage
                          imageUrl={p.imageUrl}
                          gradient={p.gradient}
                          emoji={p.emoji}
                          alt={productTitle(p, locale)}
                          className={styles.productImage}
                          emojiClassName={styles.productImage2}
                        />
                        <span className={styles.textPill}>{ageLabel(t, p)}</span>
                      </Link>
                      <div className={styles.container7}>
                        <Link href={`/product/${p.slug}`} className={styles.linkStrong}>
                          {productTitle(p, locale)}
                        </Link>
                        <Stars rating={p.rating} locale={locale} />
                        <p className={styles.paragraphStrong}>
                          {productShopName(p, locale)}
                          {p.isDigital ? ` · ${t.chat.instant}` : ` · ${t.chat.codOk}`}
                        </p>
                        <div className={styles.containerRow4}>
                          <span className={styles.textStrong}>{formatMoney(p.priceCents)}</span>
                          <button onClick={() => addToCart(p)} className={styles.buttonPill}>
                            {t.chat.add}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className={styles.containerRow5}>
        {t.chat.prompts.map((q) => (
          <button key={q} onClick={() => send(q)} disabled={busy} className={styles.buttonPill2}>
            {q}
          </button>
        ))}
      </div>

      <form
        className={styles.formRow}
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          data-chat-input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.chat.placeholder}
          enterKeyHint="send"
          aria-label={t.chat.messageLabel}
          className={styles.inputPill}
        />
        <button disabled={busy || !input.trim()} className={styles.buttonPill3}>
          {t.chat.send}
        </button>
      </form>
    </div>
  );
}

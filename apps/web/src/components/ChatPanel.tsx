"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatPrice, type CartItem, type ChatStreamEvent, type Product } from "@toymarket/shared";
import { API_URL } from "@/lib/api";
import { ageLabel, productShopName, productTitle } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { useCart } from "@/stores/cart";
import { SparkleIcon } from "./Mascot";
import { ProductImage, Stars } from "./ui";

interface Msg {
  role: "user" | "assistant";
  content: string;
  products?: Product[];
}

export function ChatPanel({ shopSlug, compact = false }: { shopSlug?: string; compact?: boolean }) {
  const { locale, t } = useLocale();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const addItem = useCart((s) => s.addItem);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Greeting follows the selected language until the conversation starts.
  useEffect(() => {
    setMessages((m) =>
      m.length <= 1
        ? [{ role: "assistant", content: shopSlug ? t.chat.greetingShop : t.chat.greeting }]
        : m,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale, shopSlug]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /** Patch the trailing assistant message (streaming tokens/products). */
  function updateLast(patch: (msg: Msg) => Msg) {
    setMessages((m) => {
      const last = m[m.length - 1];
      if (!last) return m;
      return [...m.slice(0, -1), patch(last)];
    });
  }

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setInput("");
    setBusy(true);
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((m) => [...m, { role: "user", content: message }, { role: "assistant", content: "" }]);
    try {
      const res = await fetch(`${API_URL}/chat/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history, shopSlug, locale }),
      });
      if (!res.ok || !res.body) throw new Error(`Chat API ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split("\n\n");
        buffer = chunks.pop() ?? "";
        for (const chunk of chunks) {
          if (!chunk.startsWith("data: ")) continue;
          const event = JSON.parse(chunk.slice(6)) as ChatStreamEvent;
          if (event.type === "token") {
            updateLast((msg) => ({ ...msg, content: msg.content + event.text }));
          } else if (event.type === "products") {
            updateLast((msg) => ({ ...msg, products: event.products }));
          } else if (event.type === "cart") {
            addItem(event.item as CartItem);
          } else if (event.type === "error") {
            updateLast((msg) => ({ ...msg, content: event.message }));
          }
        }
      }
    } catch {
      updateLast((msg) => ({ ...msg, content: t.chat.error }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`flex flex-col ${compact ? "h-full" : ""}`}>
      <div
        className={`min-h-0 space-y-3 overflow-y-auto px-0.5 py-2 sm:space-y-4 sm:px-1 ${compact ? "flex-1" : "max-h-[62vh]"}`}
      >
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div className={`max-w-[94%] sm:max-w-[80%] ${m.role === "user" ? "" : "w-full"}`}>
              <div
                className={`whitespace-pre-line rounded-3xl px-4 py-3 text-sm font-medium leading-relaxed ${
                  m.role === "user"
                    ? "bg-blush-400 text-white shadow-soft"
                    : "bg-white text-plum-700 shadow-card"
                }`}
              >
                {m.content || (busy && i === messages.length - 1 ? t.chat.searching : "")}
              </div>
              {m.products && m.products.length > 0 && (
                <div className="no-scrollbar -mx-1 mt-2 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-1 px-1 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0">
                  {m.products.map((p) => (
                    <div
                      key={p.id}
                      className="w-[46%] max-w-[180px] shrink-0 snap-start rounded-3xl bg-white p-2.5 shadow-card sm:w-auto sm:max-w-none"
                    >
                      <Link href={`/product/${p.slug}`} className="relative block">
                        <ProductImage
                          imageUrl={p.imageUrl}
                          gradient={p.gradient}
                          emoji={p.emoji}
                          alt={productTitle(p, locale)}
                          className="aspect-square rounded-[20px] sm:aspect-[16/9]"
                          emojiClassName="text-4xl"
                        />
                        <span className="absolute bottom-2 end-2 z-10 rounded-full bg-plum-600/85 px-2 py-0.5 text-[10.5px] font-bold text-white shadow-soft">
                          {ageLabel(t, p)}
                        </span>
                      </Link>
                      <div className="space-y-1 px-1 pb-1 pt-2">
                        <Link
                          href={`/product/${p.slug}`}
                          className="line-clamp-2 text-xs font-bold text-plum-700 hover:text-blush-600"
                        >
                          {productTitle(p, locale)}
                        </Link>
                        <Stars rating={p.rating} locale={locale} />
                        <p className="text-[11px] font-semibold text-plum-400">
                          {productShopName(p, locale)}
                          {p.isDigital ? ` · ${t.chat.instant}` : ` · ${t.chat.codOk}`}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="font-display font-semibold text-blush-600">
                            {formatPrice(p.priceCents)}
                          </span>
                          <button
                            onClick={() => useCart.getState().add(p)}
                            className="flex min-h-[36px] items-center rounded-full bg-blush-400 px-3.5 text-xs font-bold text-white transition hover:bg-blush-500 active:scale-95 sm:min-h-0 sm:py-1.5"
                          >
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

      <div className="no-scrollbar -mx-1 flex shrink-0 snap-x gap-2 overflow-x-auto px-1 py-2.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:py-3">
        {t.chat.prompts.map((q) => (
          <button
            key={q}
            onClick={() => send(q)}
            disabled={busy}
            className="flex min-h-[40px] shrink-0 snap-start items-center whitespace-nowrap rounded-full bg-white px-3.5 text-xs font-bold text-plum-600 shadow-soft transition hover:text-blush-600 disabled:opacity-50 sm:min-h-0 sm:px-3 sm:py-1.5"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        className="flex shrink-0 gap-2 pb-[env(safe-area-inset-bottom)]"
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
          className="min-h-[52px] min-w-0 flex-1 rounded-full border border-blush-100 bg-white px-5 text-base font-medium text-plum-900 outline-none placeholder:text-plum-300 focus:border-blush-300 sm:min-h-0 sm:py-3 sm:text-sm"
        />
        <button
          disabled={busy || !input.trim()}
          className="min-h-[52px] shrink-0 rounded-full bg-sage-300 px-5 font-bold text-sage-900 shadow-soft transition hover:bg-sage-200 disabled:opacity-50 sm:min-h-0 sm:px-6 sm:py-3"
        >
          {t.chat.send}
        </button>
      </form>
    </div>
  );
}

/** Floating Gift Finder button + slide-over chat, on every page (desktop). */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { t } = useLocale();
  if (pathname === "/chat") return null;
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 end-5 z-40 hidden items-center gap-2 rounded-full bg-gradient-to-br from-sage-300 to-[#7fc8bc] px-5 py-3.5 font-bold text-white shadow-fab transition hover:brightness-105 md:flex"
      >
        <SparkleIcon className="h-5 w-5" /> {t.common.giftFinder}
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-plum-900/40 sm:items-center"
          onClick={() => setOpen(false)}
        >
          <div
            className="flex h-[86vh] w-full max-w-lg flex-col rounded-t-[32px] bg-cream p-5 shadow-2xl sm:rounded-[32px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold">
                <SparkleIcon className="h-5 w-5 text-sage-500" /> {t.chat.title}
              </h2>
              <button
                onClick={() => setOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg shadow-soft transition hover:bg-blush-50"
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

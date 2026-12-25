import { useEffect, useRef, useState } from "react";
import { type CartItem, type Product } from "@toymarket/shared";
import { giftFinderAdapter } from "@/lib/adapters/gift-finder.adapter";
import { formatMoney } from "@/lib/models/format";
import { ageLabel, productShopName, productTitle } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { useCart } from "@/stores/cart";
import { type Msg } from "./ChatPanel.types";

export function useChatPanel({ shopSlug }: { shopSlug?: string }) {
  const { locale, t } = useLocale();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const addItem = useCart((s) => s.addItem);
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setMessages((m) =>
      m.length <= 1 ? [{ role: "assistant", content: shopSlug ? t.chat.greetingShop : t.chat.greeting }] : m,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale, shopSlug]);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);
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
    // API accepts at most 30 history messages; sending the whole thread
    // made long chats fail permanently once they passed that.
    const history = messages.slice(-30).map((m) => ({ role: m.role, content: m.content }));
    setMessages((m) => [...m, { role: "user", content: message }, { role: "assistant", content: "" }]);
    try {
      await giftFinderAdapter.streamChat({ message, history, shopSlug, locale }, (event) => {
        if (event.type === "token") {
          updateLast((msg) => ({ ...msg, content: msg.content + event.text }));
        } else if (event.type === "products") {
          updateLast((msg) => ({ ...msg, products: event.products }));
        } else if (event.type === "cart") {
          addItem(event.item as CartItem);
        } else if (event.type === "error") {
          updateLast((msg) => ({ ...msg, content: event.message }));
        }
      });
    } catch {
      updateLast((msg) => ({ ...msg, content: t.chat.error }));
    } finally {
      setBusy(false);
    }
  }

  const addToCart = (p: Product) => useCart.getState().add(p);
  return {
    locale,
    t,
    messages,
    setMessages,
    input,
    setInput,
    busy,
    setBusy,
    addItem,
    bottomRef,
    updateLast,
    send,
    formatMoney,
    ageLabel,
    productShopName,
    productTitle,
    addToCart,
  };
}

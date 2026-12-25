import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { fmt } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";

export function useChatInner() {
  const params = useSearchParams();
  const { t } = useLocale();
  const q = params.get("q");
  const shop = params.get("shop") ?? undefined;
  const sentRef = useRef(false);
  useEffect(() => {
    if (!q || sentRef.current) return;
    sentRef.current = true;
    const timer = setTimeout(() => {
      const input = document.querySelector<HTMLInputElement>("[data-chat-input]");
      if (!input) return;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set;
      setter?.call(input, q);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.form?.requestSubmit();
    }, 350);
    return () => clearTimeout(timer);
  }, [q]);

  return { params, t, q, shop, sentRef, fmt };
}

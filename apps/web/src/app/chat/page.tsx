"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { ChatPanel } from "@/components/ChatPanel";
import { fmt } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";

function ChatInner() {
  const params = useSearchParams();
  const { t } = useLocale();
  const q = params.get("q");
  const shop = params.get("shop") ?? undefined;
  const sentRef = useRef(false);

  // If arrived with ?q= from the hero, auto-ask once by clicking through the panel input.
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

  return (
    <div className="mx-auto flex h-[calc(100dvh-11rem)] max-w-3xl flex-col py-3 md:h-auto md:py-6">
      <h1 className="text-xl font-semibold sm:text-3xl">✨ {t.chat.title}</h1>
      <p className="mt-1 hidden font-medium text-plum-400 sm:block">
        {shop ? fmt(t.chat.browsingShop, { shop }) : t.chat.subtitle}
      </p>
      <div className="mt-3 flex min-h-0 flex-1 flex-col rounded-[32px] bg-white/60 p-4 shadow-card sm:mt-4 md:h-[72vh] md:flex-none">
        <ChatPanel shopSlug={shop} compact />
      </div>
    </div>
  );
}

function ChatFallback() {
  const { t } = useLocale();
  return <p className="py-16 text-center font-semibold text-plum-400">{t.chat.loadingAssistant}</p>;
}

export default function ChatPage() {
  return (
    <Suspense fallback={<ChatFallback />}>
      <ChatInner />
    </Suspense>
  );
}

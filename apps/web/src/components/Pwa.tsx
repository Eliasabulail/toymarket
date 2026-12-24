"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/lib/locale";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallPrompt() {
  const { t } = useLocale();
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (!deferred || dismissed) return null;

  return (
    <div className="fixed inset-x-4 bottom-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom)+0.75rem)] z-40 mx-auto flex max-w-md items-center gap-3 rounded-3xl bg-plum-900 px-5 py-3 text-white shadow-lg md:inset-x-auto md:bottom-4 md:end-4">
      <p className="flex-1 text-sm font-semibold">{t.common.installPrompt}</p>
      <button
        className="flex min-h-[44px] shrink-0 items-center rounded-full bg-blush-400 px-4 text-sm font-bold"
        onClick={async () => {
          await deferred.prompt();
          await deferred.userChoice;
          setDeferred(null);
        }}
      >
        {t.common.install}
      </button>
      <button
        aria-label={t.common.dismiss}
        onClick={() => setDismissed(true)}
        className="flex h-11 w-11 shrink-0 items-center justify-center text-lg leading-none"
      >
        ×
      </button>
    </div>
  );
}

export function ServiceWorkerRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}

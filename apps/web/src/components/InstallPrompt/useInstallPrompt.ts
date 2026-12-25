import { useEffect, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { type BeforeInstallPromptEvent } from "./InstallPrompt.types";

export function useInstallPrompt() {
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

  return { t, deferred, setDeferred, dismissed, setDismissed };
}

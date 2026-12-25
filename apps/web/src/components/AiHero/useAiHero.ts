import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";

export function useAiHero() {
  const router = useRouter();
  const { t } = useLocale();
  const [q, setQ] = useState("");

  return { router, t, q, setQ };
}

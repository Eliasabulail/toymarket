import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";

export function useChatWidget() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { t } = useLocale();

  return { open, setOpen, pathname, t };
}

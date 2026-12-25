import type { SubOrder } from "@toymarket/shared";
import { statusLabel } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { FLOW, FLOW_PREPAID } from "./OrderProgress.constants";

export function useOrderProgress({ sub }: { sub: SubOrder }) {
  const { t } = useLocale();
  const steps =
    sub.paymentMethod === "cod"
      ? FLOW
      : sub.isDigital
        ? ["pending_payment", "paid", "delivered"]
        : FLOW_PREPAID;
  const idx = steps.indexOf(sub.status);

  return { t, steps, idx, statusLabel };
}

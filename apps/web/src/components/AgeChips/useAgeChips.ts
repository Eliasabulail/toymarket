import { fmt } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";

export function useAgeChips({ active }: { active?: string }) {
  void active;
  const { t } = useLocale();
  return { t, fmt };
}

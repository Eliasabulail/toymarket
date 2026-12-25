import { useEffect } from "react";
import { useLocale } from "@/components/LocaleProvider";

export function useErrorScreen({ error }: { error: Error & { digest?: string } }) {
  const { t } = useLocale();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return { t };
}

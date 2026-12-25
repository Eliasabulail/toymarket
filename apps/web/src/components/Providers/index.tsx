"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode } from "react";
import { LocaleProvider } from "@/components/LocaleProvider";
import { type Locale } from "@/lib/i18n";
import { useProviders } from "./useProviders";

export function Providers({
  children,
  initialLocale = "en",
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  const { client } = useProviders();
  return (
    <QueryClientProvider client={client}>
      <LocaleProvider initialLocale={initialLocale}>{children}</LocaleProvider>
    </QueryClientProvider>
  );
}

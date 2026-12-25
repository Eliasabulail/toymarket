"use client";

import { ErrorScreen } from "@/screens/ErrorScreen";

export default function Page({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorScreen error={error} reset={reset} />;
}

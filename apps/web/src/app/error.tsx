"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Mascot } from "@/components/Mascot";
import { useLocale } from "@/lib/locale";

/** Route-level error boundary. Keeps the shell (header/nav) alive. */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLocale();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="py-20 text-center">
      <Mascot className="mx-auto h-24 w-24" />
      <h1 className="mt-4 text-2xl font-semibold">{t.common.somethingWrong}</h1>
      <p className="mx-auto mt-2 max-w-md font-medium text-plum-400">{t.common.errorBody}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-[48px] items-center rounded-full bg-blush-400 px-6 py-3 font-bold text-white shadow-soft transition hover:bg-blush-500"
        >
          {t.common.tryAgain}
        </button>
        <Link
          href="/"
          className="inline-flex min-h-[48px] items-center rounded-full bg-white px-6 py-3 font-bold text-plum-600 shadow-soft ring-1 ring-blush-100 transition hover:bg-blush-50"
        >
          {t.common.backHome}
        </Link>
      </div>
    </section>
  );
}

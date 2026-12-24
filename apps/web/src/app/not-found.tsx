import type { Metadata } from "next";
import Link from "next/link";
import { Mascot } from "@/components/Mascot";
import { getServerDict } from "@/lib/locale-server";

export const metadata: Metadata = { title: "Page not found" };

export default async function NotFound() {
  const { t } = await getServerDict();
  return (
    <section className="py-20 text-center">
      <Mascot className="mx-auto h-24 w-24" />
      <h1 className="mt-4 text-2xl font-semibold">{t.common.notFoundTitle}</h1>
      <p className="mx-auto mt-2 max-w-md font-medium text-plum-400">{t.common.notFoundBody}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[48px] items-center rounded-full bg-blush-400 px-6 py-3 font-bold text-white shadow-soft transition hover:bg-blush-500"
        >
          {t.common.backHome}
        </Link>
        <Link
          href="/chat"
          className="inline-flex min-h-[48px] items-center rounded-full bg-sage-300 px-6 py-3 font-bold text-sage-900 shadow-soft transition hover:bg-sage-200"
        >
          ✨ {t.common.giftFinder}
        </Link>
      </div>
    </section>
  );
}

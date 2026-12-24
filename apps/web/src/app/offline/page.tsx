import type { Metadata } from "next";
import { Mascot } from "@/components/Mascot";
import { getServerDict } from "@/lib/locale-server";

export const metadata: Metadata = { title: "Offline" };

export default async function OfflinePage() {
  const { t } = await getServerDict();
  return (
    <section className="py-20 text-center">
      <Mascot className="mx-auto h-24 w-24" />
      <h1 className="mt-4 text-2xl font-semibold">{t.common.offlineTitle}</h1>
      <p className="mx-auto mt-2 max-w-md font-medium text-plum-400">{t.common.offlineBody}</p>
    </section>
  );
}

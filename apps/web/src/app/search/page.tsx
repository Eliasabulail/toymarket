import type { Metadata } from "next";
import { Listing } from "@/components/Listing";
import { fmt } from "@/lib/i18n";
import { getServerDict } from "@/lib/locale-server";

export const metadata: Metadata = {
  title: "Search toys",
  description: "Search toys from every seller on ToyMarket, with age, price, rating and delivery filters.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string; category?: string; age?: string }>;
}) {
  const { q, sort, category, age } = await searchParams;
  const { t } = await getServerDict();
  return (
    <div className="py-6">
      <h1 className="text-2xl font-semibold sm:text-3xl">
        {q ? fmt(t.search.resultsFor, { q }) : sort === "discount" ? `⚡ ${t.home.sweetDeals}` : t.search.title}
      </h1>
      <p className="mt-1 font-medium text-plum-400">{t.search.subtitle}</p>
      <div className="mt-5">
        <Listing initial={{ q, sort, category, age }} />
      </div>
    </div>
  );
}

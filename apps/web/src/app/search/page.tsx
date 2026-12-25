import type { Metadata } from "next";
import { SearchScreen } from "@/screens/SearchScreen";

export const metadata: Metadata = {
  title: "Search toys",
  description: "Search toys from every seller on ToyMarket, with age, price, rating and delivery filters.",
};

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string; category?: string; age?: string }>;
}) {
  return <SearchScreen searchParams={searchParams} />;
}

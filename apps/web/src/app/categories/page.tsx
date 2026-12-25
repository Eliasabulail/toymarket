import type { Metadata } from "next";
import { CategoriesScreen } from "@/screens/CategoriesScreen";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Categories",
  description: "Browse every ToyMarket toy shop by category, or let the AI Gift Finder search them all.",
};

export default function Page() {
  return <CategoriesScreen />;
}

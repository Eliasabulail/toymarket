import type { Metadata } from "next";
import { categoryMetadata } from "@/screens/CategoryScreen/useCategoryScreen";
import { CategoryScreen } from "@/screens/CategoryScreen";

export const dynamic = "force-dynamic";
export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return categoryMetadata(props);
}

export default function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ age?: string }>;
}) {
  return <CategoryScreen params={params} searchParams={searchParams} />;
}

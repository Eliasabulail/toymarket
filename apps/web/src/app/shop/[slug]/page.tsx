import type { Metadata } from "next";
import { shopMetadata } from "@/screens/ShopScreen/useShopScreen";
import { ShopScreen } from "@/screens/ShopScreen";

export const dynamic = "force-dynamic";
export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return shopMetadata(props);
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <ShopScreen params={params} />;
}

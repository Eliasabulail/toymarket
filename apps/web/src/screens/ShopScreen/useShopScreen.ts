import type { Metadata } from "next";
import { formatYear } from "@/lib/models/format";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { fmt, shopName, shopTagline } from "@/lib/i18n";
import { getServerDict } from "@/lib/locale-server";

export async function getShopScreenData({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { locale, t } = await getServerDict();
  const shop = await catalogAdapter.shop(slug).catch(() => null);

  return { slug, locale, t, shop, formatYear, fmt, shopName, shopTagline };
}

export async function shopMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const shop = await catalogAdapter.shop(slug).catch(() => null);
  return {
    title: shop ? shop.name : "Shop",
    description: shop?.tagline ?? "A toy shop on ToyMarket.",
  };
}

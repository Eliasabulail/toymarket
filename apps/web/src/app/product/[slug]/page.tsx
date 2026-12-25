"use client";

import { ProductScreen } from "@/screens/ProductScreen";

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <ProductScreen params={params} />;
}

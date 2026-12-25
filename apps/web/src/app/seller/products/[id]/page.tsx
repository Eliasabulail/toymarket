"use client";

import { EditProductScreen } from "@/screens/EditProductScreen";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return <EditProductScreen params={params} />;
}

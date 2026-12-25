"use client";

import type { ReactNode } from "react";
import { SellerLayout } from "@/screens/SellerLayout";

export default function Page({ children }: { children: ReactNode }) {
  return <SellerLayout>{children}</SellerLayout>;
}

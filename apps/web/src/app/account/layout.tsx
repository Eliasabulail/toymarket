"use client";

import type { ReactNode } from "react";
import { AccountLayout } from "@/screens/AccountLayout";

export default function Page({ children }: { children: ReactNode }) {
  return <AccountLayout>{children}</AccountLayout>;
}

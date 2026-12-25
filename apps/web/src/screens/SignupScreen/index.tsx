"use client";

import { Suspense } from "react";
import { SignupInner } from "@/components/SignupInner";
import { SignupFallback } from "@/components/SignupFallback";

export function SignupScreen() {
  return (
    <Suspense fallback={<SignupFallback />}>
      <SignupInner />
    </Suspense>
  );
}

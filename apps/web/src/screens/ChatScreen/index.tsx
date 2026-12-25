"use client";

import { Suspense } from "react";
import { ChatInner } from "@/components/ChatInner";
import { ChatFallback } from "@/components/ChatFallback";

export function ChatScreen() {
  return (
    <Suspense fallback={<ChatFallback />}>
      <ChatInner />
    </Suspense>
  );
}

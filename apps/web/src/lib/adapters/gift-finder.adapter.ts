import type { ChatStreamEvent, Locale } from "@toymarket/shared";
import { httpPostStream } from "../http";

export interface GiftFinderRequest {
  message: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  shopSlug?: string;
  locale: Locale;
}

/** Split an SSE buffer into complete events plus the partial tail. */
export function parseChatStreamChunk(
  buffer: string,
  chunk: string,
): { events: ChatStreamEvent[]; rest: string } {
  const parts = (buffer + chunk).split("\n\n");
  const rest = parts.pop() ?? "";
  const events: ChatStreamEvent[] = [];
  for (const part of parts) {
    if (!part.startsWith("data: ")) continue;
    events.push(JSON.parse(part.slice(6)) as ChatStreamEvent);
  }
  return { events, rest };
}

export const giftFinderAdapter = {
  /** Stream Gift Finder replies; onEvent fires per SSE event, in order. */
  async streamChat(request: GiftFinderRequest, onEvent: (event: ChatStreamEvent) => void): Promise<void> {
    const body = await httpPostStream("/chat/stream", request);
    const reader = body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      const parsed = parseChatStreamChunk(buffer, decoder.decode(value, { stream: true }));
      buffer = parsed.rest;
      for (const event of parsed.events) onEvent(event);
    }
  },
};

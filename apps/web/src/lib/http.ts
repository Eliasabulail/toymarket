/**
 * Transport only: base URL, auth header, JSON, error normalization.
 * Endpoints and DTO mapping live in lib/adapters/*; pages and components
 * never call fetch directly.
 */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001").replace(/\/$/, "");

export class ApiError extends Error {
  readonly status: number;
  readonly path: string;

  constructor(message: string, status: number, path: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.path = path;
  }
}

/** Normalize an API error body to the message the UI has always shown. */
export function errorMessageFromBody(body: unknown, status: number, path: string): string {
  const fallback = `API ${status} on ${path}`;
  if (!body || typeof body !== "object") return fallback;
  const message = (body as { message?: unknown }).message;
  if (Array.isArray(message)) return message.join(", ");
  if (typeof message === "string") return message;
  if (message != null) return JSON.stringify(message);
  return fallback;
}

export interface HttpOptions extends RequestInit {
  /** Server-side ISR window in seconds (catalog reads). Client caching
   *  is owned by TanStack Query; user-specific reads stay no-store. */
  revalidate?: number;
  token?: string | null;
}

export async function httpRequest<T>(path: string, options: HttpOptions = {}): Promise<T> {
  const { revalidate, token, ...init } = options;
  const isServer = typeof window === "undefined";
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    ...(isServer && revalidate != null ? { next: { revalidate } } : { cache: "no-store" as const }),
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) {
    let body: unknown = null;
    try {
      body = await res.json();
    } catch {
      /* keep fallback message */
    }
    throw new ApiError(errorMessageFromBody(body, res.status, path), res.status, path);
  }
  return res.json() as Promise<T>;
}

export const httpGet = <T>(path: string, token?: string | null) => httpRequest<T>(path, { token });

/** Cached catalog read (ISR on server, 60s window). */
export const httpGetCached = <T>(path: string) => httpRequest<T>(path, { revalidate: 60 });

export const httpPost = <T>(path: string, body: unknown, token?: string | null) =>
  httpRequest<T>(path, { method: "POST", body: JSON.stringify(body), token });

export const httpPatch = <T>(path: string, body: unknown, token?: string | null) =>
  httpRequest<T>(path, { method: "PATCH", body: JSON.stringify(body), token });

export const httpDelete = <T>(path: string, token?: string | null) =>
  httpRequest<T>(path, { method: "DELETE", token });

/** Raw streaming POST for SSE endpoints; the adapter parses the events. */
export async function httpPostStream(path: string, body: unknown): Promise<ReadableStream<Uint8Array>> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok || !res.body) throw new ApiError(`Chat API ${res.status}`, res.status, path);
  return res.body;
}

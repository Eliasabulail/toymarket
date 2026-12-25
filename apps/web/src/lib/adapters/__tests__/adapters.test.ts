import { describe, expect, it } from "vitest";
import { buildProductQueryString } from "../catalog.adapter";
import { parseChatStreamChunk } from "../gift-finder.adapter";
import { errorMessageFromBody } from "../../http";
import { formatDate, formatMoney } from "../../models/format";

describe("catalog adapter query mapping", () => {
  it("omits empty params", () => {
    expect(buildProductQueryString({})).toBe("");
    expect(buildProductQueryString({ q: "", limit: 0 })).toBe("");
  });

  it("maps filters to the existing API query contract", () => {
    const qs = buildProductQueryString({
      q: "lego",
      age: "3-5",
      category: "building",
      shop: "toy-shop",
      minPrice: 500,
      maxPrice: 2000,
      minRating: 4,
      freeShipping: true,
      digital: false,
      sort: "price-asc",
      limit: 24,
      offset: 48,
    });
    const params = new URLSearchParams(qs.slice(1));
    expect(qs.startsWith("?")).toBe(true);
    expect(params.get("q")).toBe("lego");
    expect(params.get("age")).toBe("3-5");
    expect(params.get("category")).toBe("building");
    expect(params.get("shop")).toBe("toy-shop");
    expect(params.get("minPrice")).toBe("500");
    expect(params.get("maxPrice")).toBe("2000");
    expect(params.get("minRating")).toBe("4");
    expect(params.get("freeShipping")).toBe("1");
    expect(params.get("digital")).toBe("0");
    expect(params.get("sort")).toBe("price-asc");
    expect(params.get("limit")).toBe("24");
    expect(params.get("offset")).toBe("48");
  });
});

describe("http error normalization", () => {
  it("prefers the API message, joining validation arrays", () => {
    expect(errorMessageFromBody({ message: "Nope" }, 400, "/orders")).toBe("Nope");
    expect(errorMessageFromBody({ message: ["a", "b"] }, 400, "/orders")).toBe("a, b");
  });

  it("falls back to status and path", () => {
    expect(errorMessageFromBody(null, 500, "/products")).toBe("API 500 on /products");
    expect(errorMessageFromBody({}, 404, "/shops/x")).toBe("API 404 on /shops/x");
  });
});

describe("gift finder stream parsing", () => {
  it("parses complete SSE events and keeps the partial tail", () => {
    const { events, rest } = parseChatStreamChunk(
      "",
      'data: {"type":"token","text":"Hi"}\n\ndata: {"type":"token","text":" there"}\n\ndata: {"type":"tok',
    );
    expect(events).toEqual([
      { type: "token", text: "Hi" },
      { type: "token", text: " there" },
    ]);
    expect(rest).toBe('data: {"type":"tok');
  });

  it("ignores non-data chunks", () => {
    const { events, rest } = parseChatStreamChunk("", ": ping\n\n");
    expect(events).toEqual([]);
    expect(rest).toBe("");
  });
});

describe("view-model formatting", () => {
  it("formats cents as dollars exactly like the shared helper", () => {
    expect(formatMoney(0)).toBe("$0.00");
    expect(formatMoney(1999)).toBe("$19.99");
    expect(formatMoney(100000)).toBe("$1000.00");
  });

  it("formats dates with the runtime locale, as before", () => {
    const iso = "2026-12-24T10:00:00.000Z";
    expect(formatDate(iso)).toBe(new Date(iso).toLocaleDateString());
  });
});

describe("gift finder stream parsing (audit regressions)", () => {
  it("handles CRLF separators and skips malformed events", () => {
    const { events, rest } = parseChatStreamChunk(
      "",
      'data: {"type":"token","text":"Hi"}\r\n\r\ndata: not-json\n\ndata: {"type":"done","conversationId":"c1","mode":"demo"}\n\n',
    );
    expect(events).toEqual([
      { type: "token", text: "Hi" },
      { type: "done", conversationId: "c1", mode: "demo" },
    ]);
    expect(rest).toBe("");
  });
});

import { Injectable, Logger } from "@nestjs/common";
import { randomUUID } from "crypto";
import {
  AgeBucketSchema,
  formatPrice,
  type AgeBucket,
  type CartItem,
  type ChatRequest,
  type ChatStreamEvent,
  type ListingAssistInput,
  type ListingAssistResult,
  type Product,
} from "@toymarket/shared";
import { CatalogService } from "../catalog/catalog.service";
import { DataService } from "../data/data.service";
import { env } from "../config/env";

const SYSTEM_PROMPT = `You are the ToyMarket AI Gift Finder (مكتشف هدايا سوق الألعاب), helping parents and gift-givers find toys across many small sellers.
Rules:
- Only recommend toys returned by your tools. Never invent products, prices, sellers, ages or delivery times.
- Prices, ratings, sold counts, age ranges, safety badges and delivery always come from tool results. Mention the seller shop name and the recommended age.
- For a gift request, learn three things: the child's age, the budget, and what the child loves (animals, building, art, outdoor...). Ask at most one short clarifying question when something important is missing; if you already have age or interests, search right away.
- Pass the age bucket (0-2, 3-5, 6-8 or 9-12) to search_products whenever you know the child's age.
- Prefer safe, age-appropriate toys; mention the safety badge (e.g. EN71) when a toy has one.
- When the user wants to buy a specific toy, call add_to_cart, then tell them it is in the cart.
- Physical toys ship from the seller; Cash on Delivery is available. Digital products are delivered instantly.
- Keep replies short, warm and helpful, like a kind toy-shop keeper who knows every shelf.`;

const TOOLS = [
  {
    type: "function",
    function: {
      name: "search_products",
      description:
        "Search all toy sellers by keywords, category, age bucket, max price and rating.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Keywords, e.g. 'plush teddy' or 'building blocks animals'",
          },
          category: {
            type: "string",
            description: "Category slug from the catalog, e.g. plush, building, puzzles, outdoor",
          },
          age: {
            type: "string",
            enum: ["0-2", "3-5", "6-8", "9-12"],
            description: "Child age bucket; only toys whose age range overlaps are returned",
          },
          maxPriceUsd: { type: "number", description: "Maximum price in USD" },
          minRating: { type: "number", description: "Minimum rating 0-5" },
          digitalOnly: { type: "boolean", description: "Only instant-delivery digital products" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_product",
      description: "Get full details of one product by slug or id.",
      parameters: { type: "object", properties: { slugOrId: { type: "string" } }, required: ["slugOrId"] },
    },
  },
  {
    type: "function",
    function: {
      name: "compare_products",
      description: "Compare 2-4 products side by side by slug or id.",
      parameters: {
        type: "object",
        properties: { slugOrIds: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 4 } },
        required: ["slugOrIds"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_to_cart",
      description: "Add a product to the user's cart.",
      parameters: {
        type: "object",
        properties: {
          productId: { type: "string" },
          personalization: { type: "object", additionalProperties: { type: "string" } },
        },
        required: ["productId"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_order_status",
      description: "Look up an order by order id and the email used at checkout.",
      parameters: {
        type: "object",
        properties: { orderId: { type: "string" }, email: { type: "string" } },
        required: ["orderId", "email"],
      },
    },
  },
] as const;

interface ToolOutcome {
  resultForModel: string;
  events: ChatStreamEvent[];
}

function brief(p: Product) {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    titleAr: p.titleAr ?? null,
    ageMin: p.ageMin ?? 0,
    ageMax: p.ageMax ?? 12,
    safetyBadge: p.safetyBadge ?? null,
    price: formatPrice(p.priceCents),
    compareAt: p.compareAtCents ? formatPrice(p.compareAtCents) : null,
    rating: p.rating,
    reviews: p.reviewsCount,
    sold: p.soldCount,
    shop: p.shopName,
    delivery: p.isDigital ? "Instant download" : `${p.deliveryDays} days`,
    freeShipping: p.freeShipping,
    category: p.categorySlug,
  };
}

@Injectable()
export class AgentService {
  private readonly logger = new Logger(AgentService.name);
  constructor(
    private readonly catalog: CatalogService,
    private readonly data: DataService,
  ) {}

  get mode(): "demo" | "openrouter" {
    return env.OPENROUTER_API_KEY ? "openrouter" : "demo";
  }

  async *stream(req: ChatRequest): AsyncGenerator<ChatStreamEvent> {
    const conversationId = req.conversationId ?? randomUUID();
    try {
      if (this.mode === "openrouter") yield* this.streamOpenRouter(req);
      else yield* this.streamDemo(req);
      yield { type: "done", conversationId, mode: this.mode };
    } catch (err) {
      this.logger.error(err);
      yield {
        type: "error",
        message:
          req.locale === "ar"
            ? "واجه مكتشف الهدايا مشكلة. حاول مرة أخرى."
            : "The Gift Finder hit a problem. Please try again.",
      };
      yield { type: "done", conversationId, mode: this.mode };
    }
  }

  /* ---------------- tools (shared by demo + OpenRouter) ---------------- */

  private async runTool(
    name: string,
    args: Record<string, unknown>,
    shopSlug?: string,
  ): Promise<ToolOutcome> {
    if (name === "search_products") {
      const ageParsed = AgeBucketSchema.safeParse(args.age);
      const products = this.catalog.search({
        query: typeof args.query === "string" ? args.query : undefined,
        age: ageParsed.success ? ageParsed.data : undefined,
        category: typeof args.category === "string" ? args.category : undefined,
        shopSlug,
        maxPriceCents: typeof args.maxPriceUsd === "number" ? Math.round(args.maxPriceUsd * 100) : undefined,
        minRating: typeof args.minRating === "number" ? args.minRating : undefined,
        digital: args.digitalOnly === true ? true : undefined,
        limit: 6,
      });
      return {
        resultForModel: JSON.stringify(products.map(brief)),
        events: products.length ? [{ type: "products", products }] : [],
      };
    }
    if (name === "get_product") {
      const product = this.catalog.product(String(args.slugOrId ?? ""));
      return {
        resultForModel: JSON.stringify({ ...brief(product), description: product.description }),
        events: [{ type: "products", products: [product] }],
      };
    }
    if (name === "compare_products") {
      const ids = Array.isArray(args.slugOrIds) ? args.slugOrIds.map(String).slice(0, 4) : [];
      const products = ids
        .map((id) => {
          try {
            return this.catalog.product(id);
          } catch {
            return null;
          }
        })
        .filter((p): p is Product => p !== null);
      return {
        resultForModel: JSON.stringify(products.map(brief)),
        events: products.length ? [{ type: "products", products }] : [],
      };
    }
    if (name === "add_to_cart") {
      const product = this.catalog.product(String(args.productId ?? ""));
      const item: CartItem = {
        id: randomUUID(),
        productId: product.id,
        slug: product.slug,
        title: product.title,
        titleAr: product.titleAr,
        priceCents: product.priceCents,
        gradient: product.gradient,
        emoji: product.emoji,
        imageUrl: product.imageUrl,
        quantity: 1,
        shopId: product.shopId,
        shopSlug: product.shopSlug,
        shopName: product.shopName,
        isDigital: product.isDigital,
        // Model-supplied personalization is untrusted: keep string values only.
        personalization: Object.fromEntries(
          Object.entries(
            args.personalization && typeof args.personalization === "object"
              ? (args.personalization as Record<string, unknown>)
              : {},
          ).filter(([, v]) => typeof v === "string"),
        ) as Record<string, string>,
      };
      return {
        resultForModel: JSON.stringify({
          added: product.title,
          price: formatPrice(product.priceCents),
          shop: product.shopName,
        }),
        events: [{ type: "cart", item }],
      };
    }
    if (name === "get_order_status") {
      const order = this.data.orderById(String(args.orderId ?? ""));
      if (!order || order.email.toLowerCase() !== String(args.email ?? "").toLowerCase()) {
        return {
          resultForModel: JSON.stringify({ error: "Order not found for that id + email." }),
          events: [],
        };
      }
      return {
        resultForModel: JSON.stringify({
          orderId: order.id,
          status: order.status,
          total: formatPrice(order.totalCents),
          paymentMethod: order.paymentMethod,
          subOrders: order.subOrders.map((s) => ({
            shop: s.shopName,
            status: s.status,
            items: s.items.map((i) => i.title),
          })),
        }),
        events: [],
      };
    }
    return { resultForModel: JSON.stringify({ error: `Unknown tool ${name}` }), events: [] };
  }

  /* ---------------- OpenRouter mode ---------------- */

  private async *streamOpenRouter(req: ChatRequest): AsyncGenerator<ChatStreamEvent> {
    const models = [env.OPENROUTER_MODEL, env.OPENROUTER_FALLBACK_MODEL];
    const scope = req.shopSlug
      ? `\nThe buyer is browsing the shop "${req.shopSlug}"; prefer its toys.`
      : "";
    const language =
      req.locale === "ar"
        ? "\nReply in Arabic (Palestinian-friendly Modern Standard Arabic). Keep prices in $ with Western digits. Use the Arabic toy title (titleAr) when present."
        : "\nReply in English.";
    const messages: Array<Record<string, unknown>> = [
      { role: "system", content: SYSTEM_PROMPT + scope + language },
      ...req.history.map((h) => ({ role: h.role, content: h.content })),
      { role: "user", content: req.message },
    ];
    for (let step = 0; step < 4; step++) {
      const reply = await this.callOpenRouter(models, messages);
      const toolCalls = reply.tool_calls as
        Array<{ id: string; function: { name: string; arguments: string } }> | undefined;
      if (!toolCalls?.length) {
        const text = typeof reply.content === "string" ? reply.content : "";
        yield* this.tokenize(
          text ||
            (req.locale === "ar"
              ? "أخبرني عن الطفل — كم عمره، وما ميزانيتك، وماذا يحب؟"
              : "Tell me about the child — how old are they, what's your budget, and what do they love?"),
        );
        return;
      }
      messages.push({ role: "assistant", content: reply.content ?? null, tool_calls: toolCalls });
      for (const call of toolCalls) {
        let args: Record<string, unknown> = {};
        try {
          args = JSON.parse(call.function.arguments || "{}");
        } catch {
          /* keep {} */
        }
        // A bad tool call (e.g. unknown product id from the model) must
        // come back as a tool error the model can recover from, not kill
        // the whole stream.
        let outcome: ToolOutcome;
        try {
          outcome = await this.runTool(call.function.name, args, req.shopSlug);
        } catch (err) {
          outcome = {
            resultForModel: JSON.stringify({ error: err instanceof Error ? err.message : "Tool failed" }),
            events: [],
          };
        }
        for (const event of outcome.events) yield event;
        messages.push({ role: "tool", tool_call_id: call.id, content: outcome.resultForModel });
      }
    }
    yield* this.tokenize(
      req.locale === "ar"
        ? "وجدت خيارات أعلاه — اضغط على لعبة للتفاصيل، أو أخبرني بالعمر والميزانية."
        : "I found options above — tap a toy for details, or tell me the child's age and your budget.",
    );
  }

  private async callOpenRouter(
    models: string[],
    messages: Array<Record<string, unknown>>,
    tools: unknown = TOOLS,
  ): Promise<Record<string, unknown>> {
    let lastError: Error | null = null;
    for (const model of models) {
      try {
        const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ model, messages, ...(tools ? { tools } : {}) }),
          signal: AbortSignal.timeout(30_000),
        });
        if (!res.ok) throw new Error(`OpenRouter ${res.status}: ${await res.text()}`);
        const data = (await res.json()) as { choices?: Array<{ message?: Record<string, unknown> }> };
        const message = data.choices?.[0]?.message;
        if (!message) throw new Error("OpenRouter returned no message");
        return message;
      } catch (err) {
        lastError = err as Error;
        this.logger.warn(`Model ${model} failed, trying fallback: ${lastError.message}`);
      }
    }
    throw lastError ?? new Error("OpenRouter unavailable");
  }

  /* ---------------- Seller AI listing assistant ---------------- */

  async listingAssist(input: ListingAssistInput): Promise<ListingAssistResult> {
    if (this.mode === "openrouter") {
      try {
        const reply = await this.callOpenRouter(
          [env.OPENROUTER_MODEL, env.OPENROUTER_FALLBACK_MODEL],
          [
            {
              role: "system",
              content:
                'You write toy product listings for parents. Reply with ONLY valid JSON: {"title": string (max 120 chars, keyword-rich, mention age if known), "description": string (2-3 sentences, benefits and safety first), "tags": string[] (8-12 lowercase search tags)}.',
            },
            {
              role: "user",
              content: `Category: ${input.categorySlug}. Product keywords: ${input.keywords}${input.priceUsd ? `. Price: $${input.priceUsd}` : ""}`,
            },
          ],
          null,
        );
        const text = typeof reply.content === "string" ? reply.content : "";
        const json = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) as {
          title?: unknown;
          description?: unknown;
          tags?: unknown;
        };
        if (typeof json.title === "string" && json.title && typeof json.description === "string" && json.description)
          return {
            title: json.title.slice(0, 180),
            description: json.description.slice(0, 3000),
            tags: Array.isArray(json.tags)
              ? json.tags.filter((t): t is string => typeof t === "string").slice(0, 24)
              : [],
            mode: "openrouter",
          };
      } catch (err) {
        this.logger.warn(`Listing assist fell back to template: ${(err as Error).message}`);
      }
    }
    // Demo/template mode — deterministic, no key needed.
    const words = input.keywords.split(/[,\s]+/).filter(Boolean);
    const titleCase = words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
    const catName =
      this.data.categories.find((c) => c.slug === input.categorySlug)?.name ?? input.categorySlug;
    return {
      title: `${titleCase} — Safe, Fun Toy for Kids`,
      description: `Looking for ${input.keywords.toLowerCase()}? This ${catName.toLowerCase()} pick is made for happy play: safe materials, honest specs, and a price that makes sense for parents. Order today with Cash on Delivery and track your parcel from our shop to your door. Questions? Message us — we reply fast. (Generated in demo mode; set OPENROUTER_API_KEY for AI-written listings.)`,
      tags: [...new Set(words.map((w) => w.toLowerCase()))].slice(0, 10),
      mode: "demo",
    };
  }

  /** AI dispute summary for admins (template in demo mode). */
  disputeSummary(reason: string, description: string, shopName: string): string {
    return `Buyer dispute vs ${shopName}: "${reason}". Details: ${description.slice(0, 240)} Suggested: review sub-order status and seller response; refund or replacement if item faulty. (Template summary.)`;
  }

  /* ---------------- Demo mode (no API key) ---------------- */

  private async *streamDemo(req: ChatRequest): AsyncGenerator<ChatStreamEvent> {
    const text = req.message.toLowerCase();
    const ar = req.locale === "ar" || /[\u0600-\u06FF]/.test(req.message);
    const demoNote = ar
      ? "(الوضع التجريبي — فعّل OPENROUTER_API_KEY لمكتشف الهدايا الذكي.)"
      : "(Demo mode — set OPENROUTER_API_KEY for the real AI Gift Finder.)";
    const budgetMatch = text.match(/\$\s?(\d+)|(\d+)\s*(?:dollars?|دولار)/);
    const budgetUsd = budgetMatch?.[1] ?? budgetMatch?.[2];
    const maxPriceCents = budgetUsd ? parseInt(budgetUsd, 10) * 100 : undefined;
    const age = parseChildAge(text);
    const ageBucket = age === undefined ? undefined : bucketForAge(age);

    if (
      (/\border\b/.test(text) && /\b(status|where|track)\b/.test(text)) ||
      (/طلب/.test(text) && /أين|حالة|تتبع/.test(text))
    ) {
      yield* this.tokenize(
        ar
          ? `لمراجعة طلبك، افتح الحساب ← طلباتي بعد تسجيل الدخول، أو أعطني رقم الطلب وبريد الشراء وسأتحقق لك. ${demoNote}`
          : `To check an order, open Account → Orders after logging in, or give me your order id and checkout email and I'll look it up. ${demoNote}`,
      );
      return;
    }

    const cleanedQuery = req.message
      .replace(/\$\s?\d+/g, " ")
      .replace(
        /\b(gift|present|for|my|a|an|the|child|kid|son|daughter|boy|girl|year|years|old|under|below|budget|please|find|show|me|something|toy|toys)\b/gi,
        " ",
      )
      .replace(/هدية|لعبة|ألعاب|لطفل|لطفلة|ابني|ابنتي|عمره|عمرها|سنوات|سنة|تحت|ميزانية|ابحث|أريد|بدي/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const vague = !cleanedQuery && age === undefined && !maxPriceCents;
    if (vague) {
      yield* this.tokenize(
        ar
          ? `بكل سرور! أخبرني: كم عمر الطفل؟ وما ميزانيتك؟ وماذا يحب — حيوانات، بناء، رسم، لعب في الخارج؟ ${demoNote}`
          : `Happy to help! Tell me: how old is the child, what's your budget, and what do they love — animals, building, art, playing outside? ${demoNote}`,
      );
      return;
    }

    const products = this.catalog.search({
      query: cleanedQuery || undefined,
      age: ageBucket,
      shopSlug: req.shopSlug,
      maxPriceCents,
      limit: 4,
    });
    const wantsAdd =
      (/\b(add|buy|take|get me)\b/.test(text) && /\bcart\b|\bbuy\b|\btake\b/.test(text)) ||
      /أضف|اضف|اشتري|اشترِ|خذه|خذها/.test(text);
    const firstProduct = products[0];
    if (wantsAdd && firstProduct) {
      const outcome = await this.runTool("add_to_cart", { productId: firstProduct.id }, req.shopSlug);
      for (const event of outcome.events) yield event;
      const title = ar && firstProduct.titleAr ? firstProduct.titleAr : firstProduct.title;
      yield* this.tokenize(
        ar
          ? `أضفت «${title}» (${formatPrice(firstProduct.priceCents)}، من ${firstProduct.shopName}) إلى سلتك. يمكنك الدفع نقدًا عند الاستلام. ${demoNote}`
          : `Added "${title}" (${formatPrice(firstProduct.priceCents)}, from ${firstProduct.shopName}) to your cart. You can pay Cash on Delivery. ${demoNote}`,
      );
      return;
    }
    if (!products.length) {
      yield* this.tokenize(
        ar
          ? `لم أجد لعبة مناسبة بعد. جرّب «دمية دب لعمر 4 سنوات تحت $20» أو «مكعبات بناء لعمر 6 سنوات». أبحث لدى كل بائعينا. ${demoNote}`
          : `I couldn't find a matching toy yet. Try "plush teddy for a 4 year old under $20" or "building blocks for age 6". I search every seller. ${demoNote}`,
      );
      return;
    }
    yield { type: "products", products };
    const lines = products
      .map((p) => {
        const title = ar && p.titleAr ? p.titleAr : p.title;
        const ageText = ar
          ? `لعمر ${p.ageMin ?? 0}–${p.ageMax ?? 12}`
          : `ages ${p.ageMin ?? 0}–${p.ageMax ?? 12}`;
        const extra = p.isDigital
          ? ar
            ? "، تنزيل فوري"
            : ", instant download"
          : p.freeShipping
            ? ar
              ? "، توصيل مجاني"
              : ", free delivery"
            : "";
        const safety = p.safetyBadge ? `, ${p.safetyBadge}` : "";
        return `• ${title} — ${formatPrice(p.priceCents)} (★ ${p.rating}, ${ageText}${safety}, ${p.shopName}${extra})`;
      })
      .join("\n");
    yield* this.tokenize(
      ar
        ? `وجدت ${products.length} ${products.length === 1 ? "لعبة مناسبة" : "ألعاب مناسبة"} لدى بائعينا:\n${lines}\nاضغط على لعبة للتفاصيل، أو قل «أضف الأولى إلى السلة». ${demoNote}`
        : `Here ${products.length === 1 ? "is a toy" : `are ${products.length} toys`} from our sellers:\n${lines}\nTap a toy for details, or say "add the first one to cart". ${demoNote}`,
    );
  }

  private async *tokenize(text: string): AsyncGenerator<ChatStreamEvent> {
    for (const chunk of text.split(/(?<=\s)/)) {
      yield { type: "token", text: chunk };
      await new Promise((r) => setTimeout(r, 10));
    }
  }
}

/** Child age from phrases like "4 years old", "age 6", "عمره ٥ سنوات". */
function parseChildAge(text: string): number | undefined {
  const normalized = text.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  const match =
    normalized.match(/(\d{1,2})\s*(?:years?|yrs?|yo)\b/) ??
    normalized.match(/\bage\s*(\d{1,2})\b/) ??
    normalized.match(/(?:عمره|عمرها|عمر)\s*(\d{1,2})/) ??
    normalized.match(/(\d{1,2})\s*(?:سنوات|سنة|سنين)/);
  if (!match?.[1]) return undefined;
  const age = parseInt(match[1], 10);
  return age >= 0 && age <= 12 ? age : undefined;
}

function bucketForAge(age: number): AgeBucket {
  if (age <= 2) return "0-2";
  if (age <= 5) return "3-5";
  if (age <= 8) return "6-8";
  return "9-12";
}

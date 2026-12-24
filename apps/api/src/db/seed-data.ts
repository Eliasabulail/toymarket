import type {
  AuthUser,
  Category,
  Coupon,
  Dispute,
  Order,
  OrderItem,
  Payout,
  PaymentMethod,
  Product,
  Review,
  Shop,
  SubOrder,
  SubOrderStatus,
} from "@toymarket/shared";
import { DEFAULT_COMMISSION_RATE } from "@toymarket/shared";
import { seedToyProducts } from "./seed-toys";

/* Demo seed for ToyMarket (سوق الألعاب). 4 toy seller shops, 8 toy
 * categories and 160 toy products with real photos (seed-toys.ts),
 * plus seeded orders/reviews so buyer, seller and admin dashboards
 * have real data. Every seeded order/review/wishlist row references a
 * real toy product id and copies its shop, title, price and photo. */

export interface SeedUser extends AuthUser {
  password: string;
}

const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString();

export const seedUsers: SeedUser[] = [
  { id: "user-admin", email: "admin@demo.toymarket.app", password: "demo1234", displayName: "Elias (Platform Owner)", roles: ["buyer", "seller", "admin"] },
  { id: "user-buyer", email: "buyer@demo.toymarket.app", password: "demo1234", displayName: "Demo Buyer", roles: ["buyer"] },
  { id: "user-seller-plushworld", email: "seller@demo.toymarket.app", password: "demo1234", displayName: "Layla — PlushWorld", roles: ["buyer", "seller"] },
  { id: "user-seller-blockland", email: "seller2@demo.toymarket.app", password: "demo1234", displayName: "Omar — BlockLand", roles: ["buyer", "seller"] },
  { id: "user-seller-zoomtoys", email: "seller3@demo.toymarket.app", password: "demo1234", displayName: "Sami — ZoomToys", roles: ["buyer", "seller"] },
  { id: "user-seller-learnplay", email: "seller4@demo.toymarket.app", password: "demo1234", displayName: "Mira — LearnPlay", roles: ["buyer", "seller"] },
];

export const seedCategories: Category[] = [
  { id: "cat-building", slug: "building", name: "Building & Blocks", nameAr: "البناء والمكعبات", description: "Magnetic tiles, wooden blocks and stacking toys that grow with your builder.", descriptionAr: "بلاطات مغناطيسية ومكعبات خشبية وألعاب تكديس تنمو مع طفلك البنّاء.", emoji: "🧱", parentSlug: null },
  { id: "cat-plush", slug: "plush", name: "Plush & Soft Toys", nameAr: "الدمى المحشوة", description: "Cuddly bears, bunnies and soft friends for naps and bedtime.", descriptionAr: "دببة وأرانب وأصدقاء ناعمون لأوقات القيلولة والنوم.", emoji: "🧸", parentSlug: null },
  { id: "cat-cars", slug: "cars", name: "Cars & Vehicles", nameAr: "السيارات والمركبات", description: "Die-cast racers, remote-control trucks and push-along cars.", descriptionAr: "سيارات سباق معدنية وشاحنات بجهاز تحكم وسيارات دفع للصغار.", emoji: "🚗", parentSlug: null },
  { id: "cat-dolls", slug: "dolls", name: "Dolls & Playsets", nameAr: "الدمى وأطقم اللعب", description: "Baby dolls, dollhouses and pretend-play sets for little storytellers.", descriptionAr: "دمى أطفال وبيوت دمى وأطقم لعب تمثيلي لرواة القصص الصغار.", emoji: "🪆", parentSlug: null },
  { id: "cat-puzzles", slug: "puzzles", name: "Puzzles & Brain Games", nameAr: "الألغاز وألعاب الذكاء", description: "Wooden boards, jigsaws and logic puzzles for every age.", descriptionAr: "ألواح خشبية وألغاز تركيب وألغاز منطق لكل الأعمار.", emoji: "🧩", parentSlug: null },
  { id: "cat-outdoor", slug: "outdoor", name: "Outdoor & Sports", nameAr: "الهواء الطلق والرياضة", description: "Balls, bikes, water play and garden games for sunny days.", descriptionAr: "كرات ودراجات وألعاب ماء وحديقة للأيام المشمسة.", emoji: "⚽", parentSlug: null },
  { id: "cat-learning", slug: "learning", name: "Learning & STEM", nameAr: "التعليم والعلوم", description: "Alphabet boards, science kits and early STEM discovery.", descriptionAr: "ألواح الحروف وأطقم العلوم واكتشافات مبكرة في العلوم والتقنية.", emoji: "🔤", parentSlug: null },
  { id: "cat-games", slug: "games", name: "Board & Family Games", nameAr: "ألعاب الطاولة والعائلة", description: "Chess, card games and family board games for game night.", descriptionAr: "شطرنج وألعاب ورق وألعاب طاولة عائلية لسهرة الألعاب.", emoji: "🎲", parentSlug: null },
];

export const seedShops: [Shop, Shop, Shop, Shop] = [
  { id: "shop-plushworld", slug: "plushworld", name: "PlushWorld", nameAr: "عالم الدمى المحشوة", ownerId: "user-seller-plushworld", tagline: "Soft plush friends and dolls, made for cuddles.", taglineAr: "دمى محشوة ناعمة وأصدقاء للاحتضان.", brandColor: "#e88ca0", rating: 4.9, reviewsCount: 3210, salesCount: 12400, status: "active", createdAt: daysAgo(210) },
  { id: "shop-blockland", slug: "blockland", name: "BlockLand", nameAr: "أرض المكعبات", ownerId: "user-seller-blockland", tagline: "Blocks, magnetic tiles and puzzles for little builders.", taglineAr: "مكعبات وبلاطات مغناطيسية وألغاز للبنّائين الصغار.", brandColor: "#8fbc94", rating: 4.8, reviewsCount: 4530, salesCount: 19800, status: "active", createdAt: daysAgo(340) },
  { id: "shop-zoomtoys", slug: "zoomtoys", name: "ZoomToys", nameAr: "زوم للألعاب", ownerId: "user-seller-zoomtoys", tagline: "Cars, trucks and outdoor gear that keep kids moving.", taglineAr: "سيارات وشاحنات ومعدات خارجية تُبقي الأطفال في حركة.", brandColor: "#6aa9e9", rating: 4.7, reviewsCount: 3890, salesCount: 16700, status: "active", createdAt: daysAgo(280) },
  { id: "shop-learnplay", slug: "learnplay", name: "LearnPlay", nameAr: "تعلّم والعب", ownerId: "user-seller-learnplay", tagline: "Learning toys, STEM kits and family games.", taglineAr: "ألعاب تعليمية وأطقم علوم وألعاب عائلية.", brandColor: "#b39ddb", rating: 4.8, reviewsCount: 5120, salesCount: 22100, status: "active", createdAt: daysAgo(390) },
];

const shopBySlug = new Map(seedShops.map((s) => [s.slug, s]));

/* 160 toy products: seed-toys rows mapped to full shared Products. */
export const seedProducts: Product[] = seedToyProducts.map((toy, i) => {
  const shop = shopBySlug.get(toy.shopSlug);
  if (!shop) throw new Error(`seed-toys: unknown shopSlug ${toy.shopSlug} (${toy.id})`);
  const { shopSlug: _shopSlug, safetyBadge, ...rest } = toy;
  return {
    ...rest,
    shopId: shop.id,
    shopSlug: shop.slug,
    shopName: shop.name,
    shopNameAr: shop.nameAr,
    safetyBadge: safetyBadge ?? undefined,
    currency: "USD" as const,
    personalizationFields: [],
    status: "active" as const,
    createdAt: daysAgo(30 + (i % 120)),
  };
});

const productById = new Map(seedProducts.map((p) => [p.id, p]));
function toy(id: string): Product {
  const p = productById.get(id);
  if (!p) throw new Error(`seed-data: unknown toy product id ${id}`);
  return p;
}

export const seedReviews: Review[] = [
  { id: "rev-1", productId: "toy-plush-01", userId: "user-buyer", authorName: "Sara M.", rating: 5, title: "So soft, instant favourite", body: "Bought the honey bear for my daughter's nap time. Stitching is neat, fur is very soft, and it survived the washing machine.", verified: true, createdAt: daysAgo(6) },
  { id: "rev-2", productId: "toy-plush-01", userId: "user-buyer", authorName: "Daniel K.", rating: 5, title: "Perfect gift size", body: "Ordered for a birthday. Arrived exactly as pictured and the 40 cm size is ideal for hugging.", verified: true, createdAt: daysAgo(12) },
  { id: "rev-3", productId: "toy-building-02", userId: "user-buyer", authorName: "Yousef A.", rating: 5, title: "Magnets are strong", body: "The castle tiles click together firmly and the colours are lovely against the window light. My 4-year-old plays daily.", verified: true, createdAt: daysAgo(4) },
  { id: "rev-4", productId: "toy-cars-02", userId: "user-buyer", authorName: "Lena P.", rating: 4, title: "Great little truck", body: "Climbs over cushions and garden stones easily. Battery lasts a good play session; wish it came with a spare.", verified: true, createdAt: daysAgo(9) },
  { id: "rev-5", productId: "toy-learning-01", userId: "user-buyer", authorName: "Mariam H.", rating: 5, title: "Arabic letters made fun", body: "The pictures next to each letter help my son remember the sounds. Smooth wood, no sharp edges.", verified: true, createdAt: daysAgo(3) },
  { id: "rev-6", productId: "toy-dolls-01", userId: "user-buyer", authorName: "Tom R.", rating: 5, title: "Sweet baby doll", body: "Light enough for a toddler to carry everywhere, and the bottle accessory is a big hit at pretend bedtime.", verified: true, createdAt: daysAgo(15) },
  { id: "rev-7", productId: "toy-puzzles-01", userId: "user-buyer", authorName: "Nour S.", rating: 5, title: "First puzzle success", body: "Chunky animal pieces are easy for small hands to grip. Finished it alone on the second try.", verified: true, createdAt: daysAgo(7) },
  { id: "rev-8", productId: "toy-games-01", userId: "user-buyer", authorName: "Karim B.", rating: 4, title: "Family game night staple", body: "Folding wooden board stores neatly and the pieces feel solid. Teaching chess to my 8-year-old with it.", verified: true, createdAt: daysAgo(11) },
];

export const seedCoupons: Coupon[] = [
  { id: "cpn-welcome", shopId: null, shopName: null, code: "WELCOME10", percentOff: 10, description: "10% off your first ToyMarket order", active: true, expiresAt: null, createdAt: daysAgo(90) },
  { id: "cpn-plushworld", shopId: "shop-plushworld", shopName: "PlushWorld", code: "PLUSH15", percentOff: 15, description: "15% off PlushWorld soft toys and dolls", active: true, expiresAt: null, createdAt: daysAgo(30) },
  { id: "cpn-blockland", shopId: "shop-blockland", shopName: "BlockLand", code: "BLOCK10", percentOff: 10, description: "10% off BlockLand building sets and puzzles", active: true, expiresAt: null, createdAt: daysAgo(20) },
];

/* Seeded orders are built from real toy products so shop, title, price
 * and photo always match the catalog. All items in one sub-order must
 * belong to the same shop (the shop is taken from the first item). */
function orderItem(productId: string, quantity = 1): OrderItem {
  const p = toy(productId);
  return { productId: p.id, title: p.title, priceCents: p.priceCents, quantity, gradient: p.gradient, emoji: p.emoji, imageUrl: p.imageUrl, personalization: {} };
}

interface SubOrderSeed {
  id: string;
  status: SubOrderStatus;
  paymentMethod?: PaymentMethod;
  discountCents?: number;
  trackingNote?: string;
  createdDaysAgo: number;
  updatedDaysAgo: number;
  items: OrderItem[];
}

function subOrder(orderId: string, seed: SubOrderSeed): SubOrder {
  const first = toy(seed.items[0]!.productId);
  for (const item of seed.items) {
    if (toy(item.productId).shopId !== first.shopId) {
      throw new Error(`seed-data: sub-order ${seed.id} mixes shops (${item.productId})`);
    }
  }
  const subtotalCents = seed.items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);
  const shippingCents = seed.items.some((i) => !toy(i.productId).freeShipping)
    ? Math.max(...seed.items.map((i) => toy(i.productId).shippingCents))
    : 0;
  const discountCents = seed.discountCents ?? 0;
  const commissionCents = Math.round((subtotalCents - discountCents) * DEFAULT_COMMISSION_RATE);
  return {
    id: seed.id,
    orderId,
    shopId: first.shopId,
    shopSlug: first.shopSlug,
    shopName: first.shopName,
    status: seed.status,
    items: seed.items,
    subtotalCents,
    shippingCents,
    discountCents,
    commissionCents,
    commissionRate: DEFAULT_COMMISSION_RATE,
    sellerEarningsCents: subtotalCents + shippingCents - discountCents - commissionCents,
    isDigital: false,
    paymentMethod: seed.paymentMethod ?? "stripe",
    trackingNote: seed.trackingNote ?? "",
    createdAt: daysAgo(seed.createdDaysAgo),
    updatedAt: daysAgo(seed.updatedDaysAgo),
  };
}

interface OrderSeed {
  id: string;
  buyerId: string | null;
  email: string;
  status: SubOrderStatus;
  paymentMethod: PaymentMethod;
  couponCode?: string | null;
  codFeeCents?: number;
  createdDaysAgo: number;
  subOrders: SubOrderSeed[];
}

function order(seed: OrderSeed): Order {
  const subOrders = seed.subOrders.map((s) => subOrder(seed.id, s));
  const codFeeCents = seed.codFeeCents ?? 0;
  return {
    id: seed.id,
    buyerId: seed.buyerId,
    email: seed.email,
    status: seed.status,
    subOrders,
    itemsCount: subOrders.reduce((n, s) => n + s.items.reduce((m, i) => m + i.quantity, 0), 0),
    totalCents: subOrders.reduce((sum, s) => sum + s.subtotalCents + s.shippingCents - s.discountCents, 0) + codFeeCents,
    currency: "USD",
    couponCode: seed.couponCode ?? null,
    paymentMethod: seed.paymentMethod,
    codDetails: seed.paymentMethod === "cod" ? { name: "Demo Buyer", phone: "+970599000000", address: "Main Street 12", city: "Ramallah" } : null,
    codFeeCents,
    paddleTransactionId: null,
    createdAt: daysAgo(seed.createdDaysAgo),
  };
}

export const seedOrders: Order[] = [
  order({
    id: "order-seed-1", buyerId: "user-buyer", email: "buyer@demo.toymarket.app", status: "delivered", paymentMethod: "stripe", createdDaysAgo: 8,
    subOrders: [
      { id: "sub-seed-1a", status: "delivered", createdDaysAgo: 8, updatedDaysAgo: 3, items: [orderItem("toy-plush-01")] },
      { id: "sub-seed-1b", status: "delivered", createdDaysAgo: 8, updatedDaysAgo: 2, items: [orderItem("toy-building-02")] },
    ],
  }),
  order({
    id: "order-seed-2", buyerId: "user-buyer", email: "buyer@demo.toymarket.app", status: "shipped", paymentMethod: "cod", couponCode: "WELCOME10", codFeeCents: 200, createdDaysAgo: 3,
    subOrders: [
      { id: "sub-seed-2a", status: "shipped", paymentMethod: "cod", discountCents: Math.round(toy("toy-cars-02").priceCents * 0.1), trackingNote: "Handed to carrier, cash on delivery.", createdDaysAgo: 3, updatedDaysAgo: 1, items: [orderItem("toy-cars-02")] },
    ],
  }),
  order({
    id: "order-seed-3", buyerId: null, email: "guest@example.com", status: "paid", paymentMethod: "stripe", createdDaysAgo: 1,
    subOrders: [
      { id: "sub-seed-3a", status: "paid", createdDaysAgo: 1, updatedDaysAgo: 1, items: [orderItem("toy-learning-01"), orderItem("toy-games-01", 2)] },
    ],
  }),
  order({
    id: "order-seed-4", buyerId: "user-buyer", email: "buyer@demo.toymarket.app", status: "delivered_paid", paymentMethod: "cod", codFeeCents: 200, createdDaysAgo: 6,
    subOrders: [
      { id: "sub-seed-4a", status: "delivered_paid", paymentMethod: "cod", trackingNote: "Delivered and cash collected.", createdDaysAgo: 6, updatedDaysAgo: 2, items: [orderItem("toy-dolls-01")] },
    ],
  }),
  order({
    id: "order-seed-5", buyerId: "user-buyer", email: "buyer@demo.toymarket.app", status: "pending_confirmation", paymentMethod: "cod", codFeeCents: 200, createdDaysAgo: 0,
    subOrders: [
      { id: "sub-seed-5a", status: "pending_confirmation", paymentMethod: "cod", createdDaysAgo: 0, updatedDaysAgo: 0, items: [orderItem("toy-puzzles-01")] },
      { id: "sub-seed-5b", status: "pending_confirmation", paymentMethod: "cod", createdDaysAgo: 0, updatedDaysAgo: 0, items: [orderItem("toy-outdoor-01")] },
    ],
  }),
];

export const seedDisputes: Dispute[] = [
  {
    id: "dispute-seed-1",
    orderId: "order-seed-1",
    subOrderId: "sub-seed-1b",
    buyerId: "user-buyer",
    shopId: "shop-blockland",
    shopName: "BlockLand",
    reason: "Missing tiles in the set",
    description: "The magnetic tiles castle set arrived with 58 tiles instead of 64. The castle in the booklet cannot be finished. I would like the missing tiles sent or a partial refund.",
    status: "open",
    aiSummary: "Buyer reports 6 missing tiles in the delivered 64-piece magnetic set; product otherwise works. Requesting replacement tiles or partial refund. Suggested: ask seller to ship the missing tiles.",
    resolutionNote: "",
    createdAt: daysAgo(2),
  },
];

export const seedPayouts: Payout[] = [
  { id: "payout-seed-1", shopId: "shop-plushworld", amountCents: 1799, status: "manual", note: "Manual payout recorded by platform (phase 1).", createdAt: daysAgo(7) },
  { id: "payout-seed-2", shopId: "shop-learnplay", amountCents: 5398, status: "manual", note: "Manual payout recorded by platform (phase 1).", createdAt: daysAgo(5) },
];

export const seedWishlist: Array<{ userId: string; productId: string }> = [
  { userId: "user-buyer", productId: "toy-plush-03" },
  { userId: "user-buyer", productId: "toy-building-03" },
  { userId: "user-buyer", productId: "toy-cars-01" },
];

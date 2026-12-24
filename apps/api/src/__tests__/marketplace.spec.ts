import "reflect-metadata";
import { beforeEach, describe, expect, it } from "vitest";
import { CatalogService } from "../catalog/catalog.service";
import { DataService } from "../data/data.service";
import { OrdersService } from "../orders/orders.module";
import { SellerService } from "../seller/seller.module";

/**
 * Core marketplace rules. Services are instantiated directly against the
 * in-memory demo data layer (fresh seed per test) — no HTTP, no keys.
 */
describe("marketplace core rules", () => {
  let data: DataService;
  let orders: OrdersService;
  let seller: SellerService;

  beforeEach(() => {
    data = new DataService();
    orders = new OrdersService(new CatalogService(data), data);
    seller = new SellerService(data);
  });

  const plushSeller = () => data.publicUser(data.userByEmail("seller@demo.toymarket.app")!);
  const blocklandSeller = () => data.publicUser(data.userByEmail("seller2@demo.toymarket.app")!);

  it("computes commission and seller earnings from catalog prices, not client input", () => {
    const product = data.productBySlugOrId("toy-plush-01")!;
    const order = orders.createOrder({
      email: "buyer@example.com",
      paymentMethod: "stripe",
      items: [{ productId: product.id, quantity: 2, personalization: {} }],
      // A malicious client price must be ignored (stripped by Zod).
      totalCents: 1,
    });
    const sub = order.subOrders[0]!;
    const subtotal = product.priceCents * 2;
    expect(sub.subtotalCents).toBe(subtotal);
    expect(sub.commissionCents).toBe(Math.round(subtotal * 0.1));
    expect(sub.sellerEarningsCents).toBe(subtotal - sub.commissionCents);
    expect(order.totalCents).toBe(subtotal + sub.shippingCents);
  });

  it("splits a multi-seller cart into one sub-order per shop", () => {
    const order = orders.createOrder({
      email: "buyer@example.com",
      paymentMethod: "stripe",
      items: [
        { productId: "toy-plush-01", quantity: 1, personalization: {} },
        { productId: "toy-building-02", quantity: 1, personalization: {} },
      ],
    });
    expect(order.subOrders).toHaveLength(2);
    expect(new Set(order.subOrders.map((s) => s.shopId)).size).toBe(2);
  });

  it("enforces payment-method rules by product type", () => {
    const digital = seller.createProduct(plushSeller(), {
      title: "Digital Toy Gift Card",
      description: "Instant-delivery digital toy gift card for testing payment rules.",
      categorySlug: "learning",
      priceCents: 2500,
      isDigital: true,
      deliveryDays: 0,
    });
    expect(() =>
      orders.createOrder({
        email: "buyer@example.com",
        paymentMethod: "cod",
        codDetails: { name: "A Buyer", phone: "+970500000000", address: "Main Street 1", city: "Ramallah" },
        items: [{ productId: digital.id, quantity: 1, personalization: {} }],
      }),
    ).toThrow(/Cash on Delivery is only for physical/);

    expect(() =>
      orders.createOrder({
        email: "buyer@example.com",
        paymentMethod: "paddle",
        items: [{ productId: "toy-building-02", quantity: 1, personalization: {} }],
      }),
    ).toThrow(/Paddle covers digital products only/);

    expect(() =>
      orders.createOrder({
        email: "buyer@example.com",
        paymentMethod: "cod",
        items: [{ productId: "toy-building-02", quantity: 1, personalization: {} }],
      }),
    ).toThrow(/needs name, phone, address and city/);
  });

  it("COD flow: earnings credited only after delivered_paid", () => {
    const order = orders.createOrder({
      email: "buyer@example.com",
      paymentMethod: "cod",
      codDetails: { name: "A Buyer", phone: "+970500000000", address: "Main St", city: "Ramallah" },
      items: [{ productId: "toy-building-02", quantity: 1, personalization: {} }],
    });
    const sub = order.subOrders[0]!;
    expect(sub.status).toBe("pending_confirmation");
    expect(order.codFeeCents).toBe(data.codFeeCents);

    const before = seller.earnings(blocklandSeller());
    orders.transition(sub.id, "confirmed");
    orders.transition(sub.id, "shipped");
    const during = seller.earnings(blocklandSeller());
    expect(during.balanceCents).toBe(before.balanceCents);

    orders.transition(sub.id, "delivered_paid");
    const after = seller.earnings(blocklandSeller());
    expect(after.balanceCents).toBe(before.balanceCents + sub.sellerEarningsCents);
    expect(data.orderById(order.id)!.status).toBe("delivered_paid");
  });

  it("rejects illegal status transitions and restocks on refusal", () => {
    const product = data.productBySlugOrId("toy-building-02")!;
    const stockBefore = product.stock;
    const order = orders.createOrder({
      email: "buyer@example.com",
      paymentMethod: "cod",
      codDetails: { name: "A Buyer", phone: "+970500000000", address: "Main Street 1", city: "Ramallah" },
      items: [{ productId: product.id, quantity: 3, personalization: {} }],
    });
    const sub = order.subOrders[0]!;
    expect(product.stock).toBe(stockBefore - 3);
    expect(() => orders.transition(sub.id, "delivered_paid")).toThrow(/Cannot move/);
    orders.transition(sub.id, "confirmed");
    orders.transition(sub.id, "shipped");
    orders.transition(sub.id, "refused");
    expect(product.stock).toBe(stockBefore);
  });

  it("shop isolation: a seller cannot edit another shop's product", () => {
    expect(() => seller.updateProduct(blocklandSeller(), "toy-plush-01", { priceCents: 1 })).toThrow(
      /another|not found/i,
    );
    expect(() => seller.deleteProduct(plushSeller(), "toy-building-02")).toThrow(/another|not found/i);
    // Own product works.
    const updated = seller.updateProduct(plushSeller(), "toy-plush-01", {
      priceCents: 1099,
    });
    expect(updated.priceCents).toBe(1099);
  });

  it("validation: rejects malformed orders and product input", () => {
    expect(() => orders.createOrder({ email: "not-an-email", items: [] })).toThrow();
    expect(() =>
      orders.createOrder({
        email: "buyer@example.com",
        paymentMethod: "stripe",
        items: [{ productId: "toy-building-02", quantity: 0, personalization: {} }],
      }),
    ).toThrow();
    expect(() => seller.createProduct(plushSeller(), { title: "x" })).toThrow();
  });

  it("demo-pay refuses COD and never applies when provider configured flag path is taken", () => {
    const cod = orders.createOrder({
      email: "buyer@example.com",
      paymentMethod: "cod",
      codDetails: { name: "A Buyer", phone: "+970500000000", address: "Main Street 1", city: "Ramallah" },
      items: [{ productId: "toy-building-02", quantity: 1, personalization: {} }],
    });
    expect(() => orders.demoPay(cod.id)).toThrow(/nothing to simulate/);
  });

  it("seed catalog: 160 toys, 8 categories x 20, 4 shops, all with Arabic titles", () => {
    const catalog = new CatalogService(data);
    expect(data.products).toHaveLength(160);
    expect(data.shops).toHaveLength(4);
    const categories = catalog.categories();
    expect(categories).toHaveLength(8);
    for (const c of categories) expect(c.productsCount).toBe(20);
    for (const p of data.products) {
      expect(p.titleAr).toBeTruthy();
      expect(p.descriptionAr).toBeTruthy();
      expect(p.imageUrl).toMatch(/^https:\/\//);
      expect(p.ageMin).toBeLessThanOrEqual(p.ageMax!);
    }
    // Every seller shop has at least one seeded order.
    for (const shop of data.shops) {
      expect(data.subOrdersForShop(shop.id).length).toBeGreaterThan(0);
    }
    expect(data.orders.some((o) => o.paymentMethod === "cod")).toBe(true);
  });

  it("age filter returns only products overlapping the bucket", () => {
    const catalog = new CatalogService(data);
    const results = catalog.search({ age: "3-5", limit: 100 });
    expect(results.length).toBeGreaterThan(0);
    expect(results.length).toBeLessThan(160);
    for (const p of results) {
      expect(p.ageMin!).toBeLessThanOrEqual(5);
      expect(p.ageMax!).toBeGreaterThanOrEqual(3);
    }
  });
});

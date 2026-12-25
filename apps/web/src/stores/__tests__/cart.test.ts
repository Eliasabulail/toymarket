import { beforeEach, describe, expect, it } from "vitest";
import type { Product } from "@toymarket/shared";
import { useCart } from "../cart";

const product = {
  id: "toy-plush-01",
  slug: "toy-plush-01",
  title: "Plush Teddy",
  priceCents: 1999,
  gradient: "from-pink-300 to-rose-400",
  emoji: "🧸",
  imageUrl: null,
  shopId: "shop-plushworld",
  shopSlug: "plushworld",
  shopName: "PlushWorld",
  isDigital: false,
} as Product;

describe("cart store (audit regressions)", () => {
  beforeEach(() => useCart.setState({ items: [], drawerOpen: false }));

  it("merges repeat adds of the same product into one line", () => {
    useCart.getState().add(product);
    useCart.getState().add(product);
    const { items } = useCart.getState();
    expect(items).toHaveLength(1);
    expect(items[0]!.quantity).toBe(2);
  });

  it("keeps different personalization on separate lines", () => {
    useCart.getState().add(product, { name: "Sofia" });
    useCart.getState().add(product, { name: "Layla" });
    expect(useCart.getState().items).toHaveLength(2);
  });

  it("clamps quantities to the API maximum of 99", () => {
    useCart.getState().add(product, {}, 60);
    useCart.getState().add(product, {}, 60);
    expect(useCart.getState().items[0]!.quantity).toBe(99);
    const id = useCart.getState().items[0]!.id;
    useCart.getState().setQuantity(id, 500);
    expect(useCart.getState().items[0]!.quantity).toBe(99);
    useCart.getState().setQuantity(id, 0);
    expect(useCart.getState().items[0]!.quantity).toBe(1);
  });
});

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, Product } from "@toymarket/shared";

export interface CartGroup {
  shopId: string;
  shopSlug: string;
  shopName: string;
  items: CartItem[];
  subtotalCents: number;
}

const MAX_QUANTITY = 99; // matches CreateOrderSchema/AddToCartSchema
const clampQuantity = (q: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.floor(q) || 1));
const sameLine = (a: CartItem, productId: string, personalization: Record<string, string>) =>
  a.productId === productId && JSON.stringify(a.personalization) === JSON.stringify(personalization);

interface CartState {
  items: CartItem[];
  drawerOpen: boolean;
  add: (product: Product, personalization?: Record<string, string>, quantity?: number) => void;
  addItem: (item: CartItem) => void;
  remove: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  clear: () => void;
  setDrawerOpen: (open: boolean) => void;
  totalCents: () => number;
  count: () => number;
  groups: () => CartGroup[];
  hasDigital: () => boolean;
  hasPhysical: () => boolean;
}

/** Multi-seller cart: items from many shops, grouped by shop at checkout. */
export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      drawerOpen: false,
      add: (product, personalization = {}, quantity = 1) =>
        set((s) => {
          // Merge repeat adds of the same toy + personalization into one
          // line instead of duplicate checkout lines.
          const existing = s.items.find((i) => sameLine(i, product.id, personalization));
          if (existing) {
            return {
              items: s.items.map((i) =>
                i.id === existing.id ? { ...i, quantity: clampQuantity(i.quantity + quantity) } : i,
              ),
              drawerOpen: true,
            };
          }
          return {
            items: [
              ...s.items,
              {
                id: crypto.randomUUID(),
                productId: product.id,
                slug: product.slug,
                title: product.title,
                titleAr: product.titleAr,
                priceCents: product.priceCents,
                gradient: product.gradient,
                emoji: product.emoji,
                imageUrl: product.imageUrl,
                quantity: clampQuantity(quantity),
                shopId: product.shopId,
                shopSlug: product.shopSlug,
                shopName: product.shopName,
                isDigital: product.isDigital,
                personalization,
              },
            ],
            drawerOpen: true,
          };
        }),
      addItem: (item) =>
        set((s) => {
          const existing = s.items.find((i) => sameLine(i, item.productId, item.personalization));
          if (existing) {
            return {
              items: s.items.map((i) =>
                i.id === existing.id ? { ...i, quantity: clampQuantity(i.quantity + item.quantity) } : i,
              ),
              drawerOpen: true,
            };
          }
          return {
            items: [...s.items, { ...item, quantity: clampQuantity(item.quantity) }],
            drawerOpen: true,
          };
        }),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      setQuantity: (id, quantity) =>
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { ...i, quantity: clampQuantity(quantity) } : i)),
        })),
      clear: () => set({ items: [] }),
      setDrawerOpen: (open) => set({ drawerOpen: open }),
      totalCents: () => get().items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0),
      count: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
      groups: () => {
        const byShop = new Map<string, CartGroup>();
        for (const item of get().items) {
          const group = byShop.get(item.shopId) ?? {
            shopId: item.shopId,
            shopSlug: item.shopSlug,
            shopName: item.shopName,
            items: [],
            subtotalCents: 0,
          };
          group.items.push(item);
          group.subtotalCents += item.priceCents * item.quantity;
          byShop.set(item.shopId, group);
        }
        return [...byShop.values()];
      },
      hasDigital: () => get().items.some((i) => i.isDigital),
      hasPhysical: () => get().items.some((i) => !i.isDigital),
    }),
    { name: "toymarket-cart", partialize: (s) => ({ items: s.items }), skipHydration: true },
  ),
);

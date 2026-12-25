import type {
  AdminShopSummary,
  Dispute,
  Order,
  Payout,
  PlatformStats,
  Product,
  Shop,
} from "@toymarket/shared";
import { httpGet, httpPatch } from "../http";
import type { AdminPayout, PlatformSettings } from "../models/commerce";

export const adminAdapter = {
  platformStats: (token: string) => httpGet<PlatformStats>("/platform/stats", token),
  platformShops: (token: string) => httpGet<AdminShopSummary[]>("/platform/shops", token),
  setShopStatus: (token: string, id: string, status: string) =>
    httpPatch<Shop>(`/platform/shops/${encodeURIComponent(id)}/status`, { status }, token),
  platformProducts: (token: string) => httpGet<Product[]>("/platform/products", token),
  setProductStatus: (token: string, id: string, status: string) =>
    httpPatch<Product>(`/platform/products/${encodeURIComponent(id)}/status`, { status }, token),
  platformOrders: (token: string) => httpGet<Order[]>("/platform/orders", token),
  platformDisputes: (token: string) => httpGet<Dispute[]>("/platform/disputes", token),
  resolveDispute: (token: string, id: string, status: string, resolutionNote?: string) =>
    httpPatch<Dispute>(
      `/platform/disputes/${encodeURIComponent(id)}/resolve`,
      { status, resolutionNote },
      token,
    ),
  platformPayouts: (token: string) => httpGet<AdminPayout[]>("/platform/payouts", token),
  payoutPaid: (token: string, id: string) =>
    httpPatch<Payout>(`/platform/payouts/${encodeURIComponent(id)}/paid`, {}, token),
  platformSettings: (token: string, body: { commissionRate?: number; codFeeCents?: number }) =>
    httpPatch<PlatformSettings>("/platform/settings", body, token),
};

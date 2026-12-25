import type {
  Coupon,
  EarningsInfo,
  ListingAssistResult,
  Payout,
  Product,
  SellerStats,
  Shop,
  SubOrder,
} from "@toymarket/shared";
import { httpDelete, httpGet, httpPatch, httpPost } from "../http";
import type { SellerSubOrder } from "../models/commerce";

export const sellerAdapter = {
  myShop: (token: string) => httpGet<Shop>("/seller/shop", token),
  createShop: (token: string, body: unknown) => httpPost<Shop>("/seller/shop", body, token),
  updateShop: (token: string, body: unknown) => httpPatch<Shop>("/seller/shop", body, token),
  sellerDashboard: (token: string) => httpGet<SellerStats>("/seller/dashboard", token),
  sellerProducts: (token: string) => httpGet<Product[]>("/seller/products", token),
  createProduct: (token: string, body: unknown) => httpPost<Product>("/seller/products", body, token),
  updateProduct: (token: string, id: string, body: unknown) =>
    httpPatch<Product>(`/seller/products/${encodeURIComponent(id)}`, body, token),
  deleteProduct: (token: string, id: string) =>
    httpDelete<{ deleted: boolean }>(`/seller/products/${encodeURIComponent(id)}`, token),
  listingAssist: (token: string, body: unknown) =>
    httpPost<ListingAssistResult>("/seller/ai/listing-assist", body, token),
  sellerOrders: (token: string) => httpGet<SellerSubOrder[]>("/seller/orders", token),
  setSubOrderStatus: (token: string, subId: string, status: string, trackingNote?: string) =>
    httpPatch<SubOrder>(
      `/seller/orders/${encodeURIComponent(subId)}/status`,
      { status, trackingNote },
      token,
    ),
  sellerCoupons: (token: string) => httpGet<Coupon[]>("/seller/coupons", token),
  createCoupon: (token: string, body: unknown) => httpPost<Coupon>("/seller/coupons", body, token),
  deleteCoupon: (token: string, id: string) =>
    httpDelete<{ deleted: boolean }>(`/seller/coupons/${encodeURIComponent(id)}`, token),
  earnings: (token: string) => httpGet<EarningsInfo>("/seller/earnings", token),
  requestPayout: (token: string) => httpPost<Payout>("/seller/payouts/request", {}, token),
};

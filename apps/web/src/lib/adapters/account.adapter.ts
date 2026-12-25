import type { Dispute, Product, Review } from "@toymarket/shared";
import { httpDelete, httpGet, httpPost } from "../http";
import type { MyReview } from "../models/commerce";

export const accountAdapter = {
  wishlist: (token: string) => httpGet<Product[]>("/account/wishlist", token),
  addWishlist: (token: string, productId: string) =>
    httpPost<{ added: boolean }>(`/account/wishlist/${encodeURIComponent(productId)}`, {}, token),
  removeWishlist: (token: string, productId: string) =>
    httpDelete<{ removed: boolean }>(`/account/wishlist/${encodeURIComponent(productId)}`, token),
  myReviews: (token: string) => httpGet<MyReview[]>("/account/reviews", token),
  createReview: (token: string, body: unknown) => httpPost<Review>("/account/reviews", body, token),
  myDisputes: (token: string) => httpGet<Dispute[]>("/account/disputes", token),
  createDispute: (token: string, body: unknown) => httpPost<Dispute>("/account/disputes", body, token),
};

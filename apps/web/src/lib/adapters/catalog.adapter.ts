import type { Category, Product, Shop } from "@toymarket/shared";
import { httpGetCached } from "../http";
import type { ProductDetail, ProductQuery, ShopDetail } from "../models/catalog";

/** Map listing filters to the catalog API query string (contract unchanged). */
export function buildProductQueryString(params: ProductQuery = {}): string {
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.age) qs.set("age", params.age);
  if (params.category) qs.set("category", params.category);
  if (params.shop) qs.set("shop", params.shop);
  if (params.minPrice != null) qs.set("minPrice", String(params.minPrice));
  if (params.maxPrice != null) qs.set("maxPrice", String(params.maxPrice));
  if (params.minRating != null) qs.set("minRating", String(params.minRating));
  if (params.freeShipping) qs.set("freeShipping", "1");
  if (params.digital != null) qs.set("digital", params.digital ? "1" : "0");
  if (params.sort) qs.set("sort", params.sort);
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.offset) qs.set("offset", String(params.offset));
  return qs.toString() ? `?${qs}` : "";
}

export const catalogAdapter = {
  categories: () => httpGetCached<Category[]>("/categories"),
  category: (slug: string) => httpGetCached<Category>(`/categories/${encodeURIComponent(slug)}`),
  shops: () => httpGetCached<Shop[]>("/shops"),
  shop: (slug: string) => httpGetCached<ShopDetail>(`/shops/${encodeURIComponent(slug)}`),
  products: (params: ProductQuery = {}) =>
    httpGetCached<Product[]>(`/products${buildProductQueryString(params)}`),
  product: (slug: string) => httpGetCached<ProductDetail>(`/products/${encodeURIComponent(slug)}`),
  deals: (limit = 12, age?: string) =>
    httpGetCached<Product[]>(`/deals?limit=${limit}${age ? `&age=${encodeURIComponent(age)}` : ""}`),
  recommendations: (category?: string, limit = 12, age?: string) =>
    httpGetCached<Product[]>(
      `/recommendations?limit=${limit}${category ? `&category=${encodeURIComponent(category)}` : ""}${age ? `&age=${encodeURIComponent(age)}` : ""}`,
    ),
};

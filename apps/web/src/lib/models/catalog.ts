import type { Product, Review, Shop } from "@toymarket/shared";

/** Catalog view models. Language-aware display fields (title/titleAr,
 *  name/nameAr, ...) are resolved by the helpers in lib/i18n. */
export interface ProductQuery {
  q?: string;
  age?: string;
  category?: string;
  shop?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  freeShipping?: boolean;
  digital?: boolean;
  sort?: string;
  limit?: number;
  offset?: number;
}

export interface ProductDetail {
  product: Product;
  shop: Shop;
  reviews: Review[];
  related: Product[];
}

export type ShopDetail = Shop & { productsCount: number };

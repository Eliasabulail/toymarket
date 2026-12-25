/**
 * Compatibility barrel. New code imports the domain adapter directly
 * (lib/adapters/*.adapter) and view models from lib/models/*.
 */
import { accountAdapter } from "./adapters/account.adapter";
import { adminAdapter } from "./adapters/admin.adapter";
import { authAdapter } from "./adapters/auth.adapter";
import { catalogAdapter } from "./adapters/catalog.adapter";
import { ordersAdapter } from "./adapters/orders.adapter";
import { sellerAdapter } from "./adapters/seller.adapter";

export { API_URL } from "./http";
export type { ProductDetail, ProductQuery } from "./models/catalog";
export type { AdminPayout, SellerSubOrder } from "./models/commerce";

export const api = {
  ...catalogAdapter,
  ...ordersAdapter,
  ...authAdapter,
  ...accountAdapter,
  ...sellerAdapter,
  ...adminAdapter,
};

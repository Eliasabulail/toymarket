import type { AuthUser, Order, Payout, Review, SubOrder } from "@toymarket/shared";

export interface AuthSession {
  token: string;
  user: AuthUser;
  mode: string;
}

export type SellerSubOrder = SubOrder & { buyerEmail: string; codDetails: Order["codDetails"] };
export type AdminPayout = Payout & { shopName: string };
export type MyReview = Review & { productTitle: string };

export interface StripeSessionResult {
  status: string;
  url?: string;
  message?: string;
}

export interface PaddleCheckoutResult {
  status: string;
  transactionId?: string;
  message?: string;
}

export interface PlatformSettings {
  commissionRate: number;
  codFeeCents: number;
}

import type { Order, PaymentMethodsInfo, SubOrder } from "@toymarket/shared";
import { httpGet, httpPatch, httpPost } from "../http";
import type { PaddleCheckoutResult, StripeSessionResult } from "../models/commerce";

export const ordersAdapter = {
  paymentMethods: () => httpGet<PaymentMethodsInfo>("/payments/methods"),
  createOrder: (body: unknown, token?: string | null) => httpPost<Order>("/orders", body, token),
  myOrders: (token: string) => httpGet<Order[]>("/orders/mine", token),
  order: (id: string, token?: string | null, email?: string) =>
    httpGet<Order>(
      `/orders/${encodeURIComponent(id)}${email ? `?email=${encodeURIComponent(email)}` : ""}`,
      token,
    ),
  cancelOrder: (token: string, id: string) =>
    httpPatch<Order>(`/orders/${encodeURIComponent(id)}/cancel`, {}, token),
  confirmReceipt: (token: string, subId: string) =>
    httpPatch<SubOrder>(`/orders/sub/${encodeURIComponent(subId)}/confirm-receipt`, {}, token),
  demoPay: (id: string) => httpPost<Order>(`/orders/${encodeURIComponent(id)}/demo-pay`, {}),
  stripeSession: (orderId: string) => httpPost<StripeSessionResult>("/payments/stripe/session", { orderId }),
  paddleCheckout: (orderId: string) =>
    httpPost<PaddleCheckoutResult>("/payments/paddle/checkout", { orderId }),
};

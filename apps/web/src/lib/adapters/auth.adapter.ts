import type { AuthUser } from "@toymarket/shared";
import { httpGet, httpPost } from "../http";
import type { AuthSession } from "../models/commerce";

export const authAdapter = {
  signup: (body: unknown) => httpPost<AuthSession>("/auth/signup", body),
  login: (body: unknown) => httpPost<AuthSession>("/auth/login", body),
  me: (token: string) => httpGet<{ user: AuthUser; mode: string }>("/auth/me", token),
};

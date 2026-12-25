import { type Product } from "@toymarket/shared";

export interface Msg {
  role: "user" | "assistant";
  content: string;
  products?: Product[];
}

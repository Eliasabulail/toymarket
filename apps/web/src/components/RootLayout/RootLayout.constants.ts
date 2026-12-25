import dynamic from "next/dynamic";
import { Fredoka, Quicksand, Rubik } from "next/font/google";

// ToyMarket type: Fredoka display + Quicksand body, Rubik for Arabic.
export const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-display",
  display: "swap",
});
export const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});
export const rubik = Rubik({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

// Below-the-fold / interaction-only widgets are code-split out of the
// first-load bundle and loaded lazily.
export const CartDrawer = dynamic(() => import("@/components/CartDrawer").then((m) => m.CartDrawer));
export const ChatWidget = dynamic(() => import("@/components/ChatWidget").then((m) => m.ChatWidget));
export const InstallPrompt = dynamic(() => import("@/components/InstallPrompt").then((m) => m.InstallPrompt));
export const ServiceWorkerRegister = dynamic(() =>
  import("@/components/ServiceWorkerRegister").then((m) => m.ServiceWorkerRegister),
);

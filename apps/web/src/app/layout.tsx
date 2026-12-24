import type { Metadata, Viewport } from "next";
import dynamic from "next/dynamic";
import { Fredoka, Quicksand, Rubik } from "next/font/google";
import type { ReactNode } from "react";
import { BottomNav, PageMain } from "@/components/BottomNav";
import { Footer, Header } from "@/components/Header";
import { Providers } from "@/components/Providers";
import { getLocale } from "@/lib/locale-server";
import "./globals.css";

// ToyMarket type: Fredoka display + Quicksand body, Rubik for Arabic.
const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-display",
  display: "swap",
});
const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});
const rubik = Rubik({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

// Below-the-fold / interaction-only widgets are code-split out of the
// first-load bundle and loaded lazily.
const CartDrawer = dynamic(() => import("@/components/CartDrawer").then((m) => m.CartDrawer));
const ChatWidget = dynamic(() => import("@/components/ChatPanel").then((m) => m.ChatWidget));
const InstallPrompt = dynamic(() => import("@/components/Pwa").then((m) => m.InstallPrompt));
const ServiceWorkerRegister = dynamic(() =>
  import("@/components/Pwa").then((m) => m.ServiceWorkerRegister),
);

export const metadata: Metadata = {
  title: {
    default: "ToyMarket — Gentle Toys, Happy Little Ones",
    template: "%s | ToyMarket",
  },
  description:
 "Toys marketplace with an AI Gift Finder: shop gentle, safe toys across many small sellers, in English or Arabic, with Cash on Delivery.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "ToyMarket" },
  openGraph: {
    type: "website",
    siteName: "ToyMarket",
    title: "ToyMarket — Toys Marketplace",
    description:
 "Tell the AI Gift Finder the age and budget, and it finds the right toy across every seller.",
  },
  twitter: { card: "summary" },
};
export const viewport: Viewport = {
  themeColor: "#e88ca0",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`${fredoka.variable} ${quicksand.variable} ${rubik.variable}`}
    >
      <body>
        <Providers initialLocale={locale}>
          <Header />
          <PageMain>{children}</PageMain>
          <Footer />
          <BottomNav />
          <CartDrawer />
          <ChatWidget />
          <InstallPrompt />
          <ServiceWorkerRegister />
        </Providers>
      </body>
    </html>
  );
}

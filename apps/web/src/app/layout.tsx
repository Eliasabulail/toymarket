import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { RootLayout } from "@/components/RootLayout";
import "./globals.css";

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

export default function Layout({ children }: { children: ReactNode }) {
  return <RootLayout>{children}</RootLayout>;
}

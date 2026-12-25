import type { ReactNode } from "react";
import { BottomNav } from "@/components/BottomNav";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PageMain } from "@/components/PageMain";
import { Providers } from "@/components/Providers";
import {
  CartDrawer,
  ChatWidget,
  fredoka,
  InstallPrompt,
  quicksand,
  rubik,
  ServiceWorkerRegister,
} from "./RootLayout.constants";
import { getRootLayoutData } from "./useRootLayout";

export async function RootLayout({ children }: { children: ReactNode }) {
  const { locale } = await getRootLayoutData();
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

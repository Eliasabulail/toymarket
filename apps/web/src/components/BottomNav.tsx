"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useLocale } from "@/lib/locale";
import { useMounted } from "@/lib/use-mounted";
import { useAuth } from "@/stores/auth";
import { useCart } from "@/stores/cart";
import { SparkleIcon } from "./Mascot";

/**
 * Routes where the bottom tab bar is hidden on mobile because the page has
 * its own focused bottom UI: chat (input bar) and checkout (pay bar).
 */
const NAV_HIDDEN_ROUTES = ["/chat", "/checkout"];

function navHidden(pathname: string | null) {
  return pathname != null && NAV_HIDDEN_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

/** Main content wrapper: 24px gutters on mobile, per the approved design. */
export function PageMain({ children }: { children: ReactNode }) {
  return <main className="mx-auto w-full max-w-7xl px-6">{children}</main>;
}

const iconProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  viewBox: "0 0 24 24",
  className: "mx-auto h-6 w-6",
 "aria-hidden": true,
} as const;

/**
 * Floating mobile tab bar: Home, Categories, raised sage AI Gift Finder
 * in the center, Cart with live badge, Account. Mobile only (<768px).
 */
export function BottomNav() {
  const pathname = usePathname();
  const mounted = useMounted();
  const { t } = useLocale();
  const count = useCart((s) => s.count());
  const user = useAuth((s) => s.user);

  if (navHidden(pathname)) return null;

  const items = [
    {
      href: "/",
      label: t.common.home,
      active: pathname === "/",
      icon: (
        <svg {...iconProps}>
          <path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z" />
        </svg>
      ),
    },
    {
      href: "/categories",
      label: t.common.categories,
      active: pathname === "/categories" || (pathname?.startsWith("/category/") ?? false),
      icon: (
        <svg {...iconProps}>
          <rect x="4" y="4" width="7" height="7" rx="2" />
          <rect x="13" y="4" width="7" height="7" rx="2" />
          <rect x="4" y="13" width="7" height="7" rx="2" />
          <rect x="13" y="13" width="7" height="7" rx="2" />
        </svg>
      ),
    },
    { href: "/chat", label: t.common.giftFinder, active: false, center: true },
    {
      href: "/cart",
      label: t.common.cart,
      active: pathname === "/cart",
      badge: mounted ? count : 0,
      icon: (
        <svg {...iconProps}>
          <circle cx="9" cy="20" r="1.6" />
          <circle cx="17" cy="20" r="1.6" />
          <path d="M3 3h2l2.6 12.4a1 1 0 0 0 1 .6h8.9a1 1 0 0 0 1-.8L20 7H6" />
        </svg>
      ),
    },
    {
      href: mounted && user ? "/account/orders" : "/login",
      label: t.common.account,
      active: (pathname?.startsWith("/account") ?? false) || pathname === "/login",
      icon: (
        <svg {...iconProps} strokeWidth={2.1}>
          <circle cx="12" cy="8" r="3.6" />
          <path d="M5 20c1.4-3.2 4-4.8 7-4.8s5.6 1.6 7 4.8" />
        </svg>
      ),
    },
  ];

  return (
    <nav
      aria-label={t.common.primaryNav}
      className="fixed inset-x-5 bottom-5 z-40 rounded-[34px] bg-white/95 shadow-nav backdrop-blur md:hidden"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto grid max-w-md grid-cols-5 px-2.5 pb-3 pt-3.5">
        {items.map((item) =>
          item.center ? (
            <Link
              key={item.label}
              href={item.href}
              aria-label={t.chat.title}
              className="relative flex flex-col items-center justify-end"
            >
              <span className="-mt-9 mb-1.5 flex h-[62px] w-[62px] items-center justify-center rounded-full border-[5px] border-cream bg-gradient-to-br from-sage-300 to-[#7fc8bc] text-white shadow-fab transition active:scale-95">
                <SparkleIcon className="h-[26px] w-[26px]" />
              </span>
              <span className="text-[11.5px] font-bold leading-none text-sage-700">{item.label}</span>
            </Link>
          ) : (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-1 transition active:scale-95 ${
                item.active ? "text-blush-600" : "text-plum-400"
              }`}
            >
              <span className="relative">
                {item.icon}
                {item.badge != null && item.badge > 0 && (
                  <span className="absolute -end-3 -top-1.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-blush-400 px-1 text-[10.5px] font-bold text-white ring-2 ring-white">
                    {item.badge > 99 ? "99+" : item.badge}
                  </span>
                )}
              </span>
              <span className="text-[11.5px] font-bold leading-none">{item.label}</span>
              {item.active && <span className="h-[5px] w-[5px] rounded-full bg-blush-400" />}
            </Link>
          ),
        )}
      </div>
    </nav>
  );
}

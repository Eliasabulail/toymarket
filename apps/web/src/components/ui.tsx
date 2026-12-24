import Link from "next/link";
import type { ReactNode } from "react";
import { fmt, getDict, statusLabel, type Locale } from "@/lib/i18n";

/**
 * Presentational primitives — Server Components by default; locale is
 * passed in (defaults to English) so they work in both server and
 * client trees.
 */

export function Stars({
  rating,
  count,
  locale = "en",
}: {
  rating: number;
  count?: number;
  locale?: Locale;
}) {
  const t = getDict(locale);
  if (!rating) return <span className="text-xs font-semibold text-plum-300 sm:text-sm">{t.common.noRatings}</span>;
  return (
    <span className="whitespace-nowrap text-xs font-bold text-amber-500 sm:text-sm">
      ★
      <span className="ms-1 text-plum-600">
        {rating.toFixed(1)}
        {count != null ? (
          <span className="font-semibold text-plum-300"> ({count.toLocaleString()})</span>
        ) : null}
      </span>
    </span>
  );
}

const STATUS_STYLES: Record<string, string> = {
  pending_payment: "bg-amber-100 text-amber-800",
  pending_confirmation: "bg-amber-100 text-amber-800",
  confirmed: "bg-sage-100 text-sage-700",
  paid: "bg-sage-100 text-sage-700",
  shipped: "bg-blush-100 text-blush-700",
  delivered: "bg-sage-100 text-sage-900",
  delivered_paid: "bg-sage-100 text-sage-900",
  completed: "bg-sage-500 text-white",
  cancelled: "bg-cream-200 text-plum-500",
  refused: "bg-red-100 text-red-700",
  refunded: "bg-red-100 text-red-700",
  active: "bg-sage-100 text-sage-700",
  pending: "bg-amber-100 text-amber-800",
  suspended: "bg-red-100 text-red-700",
  hidden: "bg-cream-200 text-plum-500",
  open: "bg-amber-100 text-amber-800",
  resolved: "bg-sage-100 text-sage-700",
  rejected: "bg-red-100 text-red-700",
  manual: "bg-blush-100 text-blush-700",
};

export function StatusBadge({ status, locale = "en" }: { status: string; locale?: Locale }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_STYLES[status] ?? "bg-cream-200 text-plum-600"}`}
    >
      {statusLabel(getDict(locale), status)}
    </span>
  );
}

export function EmptyState({
  emoji,
  title,
  children,
}: {
  emoji: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-3xl bg-white px-6 py-14 text-center shadow-card">
      <div className="text-5xl">{emoji}</div>
      <h2 className="mt-4 text-xl font-semibold">{title}</h2>
      {children && <div className="mx-auto mt-2 max-w-md text-sm font-medium text-plum-400">{children}</div>}
    </div>
  );
}

export function RequireLogin({ what, locale = "en" }: { what: string; locale?: Locale }) {
  const t = getDict(locale);
  return (
    <EmptyState emoji="🧸" title={fmt(t.common.requireLoginTitle, { what })}>
      <p>{t.common.requireLoginBody}</p>
      <div className="mt-5 flex justify-center gap-3">
        <Link
          href="/login"
          className="rounded-full bg-blush-400 px-5 py-2.5 font-bold text-white shadow-soft transition hover:bg-blush-500"
        >
          {t.common.login}
        </Link>
        <Link
          href="/signup"
          className="rounded-full bg-white px-5 py-2.5 font-bold text-plum-600 shadow-soft ring-1 ring-blush-100 transition hover:bg-blush-50"
        >
          {t.common.signup}
        </Link>
      </div>
    </EmptyState>
  );
}

/* 16px text + 48px height on phones (no iOS focus zoom, thumb-friendly);
   compact designed sizes from sm up. */
export const inputCls =
 "min-h-[48px] w-full rounded-2xl border border-blush-100 bg-white px-4 py-3 text-base font-medium text-plum-900 outline-none placeholder:text-plum-300 focus:border-blush-300 focus:ring-2 focus:ring-blush-100 sm:min-h-0 sm:py-2.5 sm:text-sm";
export const labelCls = "mb-1 block text-sm font-bold text-plum-600";

/**
 * Product imagery: real photo when the listing has one, otherwise the
 * gradient + emoji placeholder. Plain img keeps remote demo CDNs simple.
 */
export function ProductImage({
  imageUrl,
  gradient,
  emoji,
  alt,
  className = "",
  emojiClassName = "text-5xl",
}: {
  imageUrl?: string | null;
  gradient: string;
  emoji: string;
  alt: string;
  className?: string;
  emojiClassName?: string;
}) {
  if (imageUrl) {
    return (
      <div className={`relative overflow-hidden bg-white ring-1 ring-cream-200 ${className}`}>
        <img
          src={imageUrl}
          alt={alt}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-contain p-2"
        />
      </div>
    );
  }
  return (
    <div
      className={`flex items-center justify-center bg-gradient-to-br ${gradient} ${className}`}
      aria-label={alt}
      role="img"
    >
      <span className={`${emojiClassName} drop-shadow`}>{emoji}</span>
    </div>
  );
}

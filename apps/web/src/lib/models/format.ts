import { formatPrice } from "@toymarket/shared";

/** Money/date display formatting for view models. Output is unchanged
 *  from the shared formatPrice / toLocaleDateString call sites. */
export function formatMoney(cents: number): string {
  return formatPrice(cents);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString();
}

export function formatYear(iso: string): number {
  return new Date(iso).getFullYear();
}

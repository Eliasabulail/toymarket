export const STATUS_STYLES: Record<string, string> = {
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

export const styles = {
  badge: "inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ",
  fallback: "bg-cream-200 text-plum-600",
} as const;

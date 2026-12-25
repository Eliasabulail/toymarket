export const styles = {
  root: "mt-12 bg-white/70 pb-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom)+1.5rem)] text-plum-500 sm:mt-16 md:pb-0 ",
  root2: "/chat",
  root3: "hidden md:block",
  containerGrid: "mx-auto grid max-w-7xl gap-8 px-6 py-12 sm:grid-cols-4",
  paragraphRow: "flex items-center gap-2 font-display text-2xl font-semibold text-plum-600",
  text: "-ms-2 text-blush-400",
  mascot: "h-9 w-9",
  paragraph: "mt-2 text-sm font-medium",
  paragraphStrong: "font-display font-semibold text-plum-600",
  list: "mt-2 space-y-1.5 text-sm font-medium",
  link: "hover:text-blush-600",
  paragraphCentered: "border-t border-blush-100 px-6 py-4 text-center text-xs font-medium text-plum-400",
} as const;

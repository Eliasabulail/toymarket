export const styles = {
  rootCard: "flex h-full flex-col rounded-[28px] bg-white p-3 shadow-card transition hover:shadow-lift",
  container: "relative",
  link: "block",
  productImage: "aspect-[4/3] rounded-[22px]",
  productImage2: "text-5xl sm:text-6xl",
  textPill:
    "absolute start-2.5 top-2.5 z-10 rounded-full bg-blush-400 px-2.5 py-1 text-xs font-bold text-white shadow-soft",
  textPill2:
    "absolute bottom-2.5 end-2.5 z-10 rounded-full bg-plum-600/85 px-2.5 py-1 text-[11.5px] font-bold text-white shadow-soft",
  containerRow: "flex flex-1 flex-col gap-1 px-1 pb-1 pt-3",
  linkStrong: "line-clamp-2 min-h-[2.5em] text-sm font-bold leading-snug text-plum-700 hover:text-blush-600",
  containerRow2: "flex flex-wrap items-center gap-x-1.5",
  textStrong: "text-[11px] font-semibold text-plum-300 sm:text-xs",
  containerRow3: "mt-1 flex flex-wrap items-baseline gap-x-2",
  textStrong2: "font-display text-lg font-semibold text-blush-600",
  textStrong3: "text-[13px] font-semibold text-plum-300 line-through",
  containerRow4: "flex flex-wrap items-center gap-1.5 text-[11.5px] font-semibold text-plum-400",
  link2: "hover:text-blush-600",
  textPill3: "rounded-full bg-sage-50 px-2 py-0.5 text-[10.5px] font-bold text-sage-700",
  textPill4: "rounded-full bg-[#fdf0e3] px-2 py-0.5 text-[10.5px] font-bold text-[#c07a2e]",
  textPill5: "rounded-full bg-blush-50 px-2 py-0.5 text-[10.5px] font-bold text-blush-700",
} as const;

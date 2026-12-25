export const styles = {
  rootRow: "flex flex-col ",
  root: "h-full",
  containerScroll: "min-h-0 space-y-3 overflow-y-auto px-0.5 py-2 sm:space-y-4 sm:px-1 ",
  containerRow: "flex-1",
  container: "max-h-[62vh]",
  containerRow2: "flex justify-end",
  containerRow3: "flex justify-start",
  container2: "max-w-[94%] sm:max-w-[80%] ",
  container3: "user",
  container4: "w-full",
  container5: "whitespace-pre-line rounded-3xl px-4 py-3 text-sm font-medium leading-relaxed ",
  container6: "bg-blush-400 text-white shadow-soft",
  containerCard: "bg-white text-plum-700 shadow-card",
  containerGrid:
    "no-scrollbar -mx-1 mt-2 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-1 px-1 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0",
  containerCard2:
    "w-[46%] max-w-[180px] shrink-0 snap-start rounded-3xl bg-white p-2.5 shadow-card sm:w-auto sm:max-w-none",
  link: "relative block",
  productImage: "aspect-square rounded-[20px] sm:aspect-[16/9]",
  productImage2: "text-4xl",
  textPill:
    "absolute bottom-2 end-2 z-10 rounded-full bg-plum-600/85 px-2 py-0.5 text-[10.5px] font-bold text-white shadow-soft",
  container7: "space-y-1 px-1 pb-1 pt-2",
  linkStrong: "line-clamp-2 text-xs font-bold text-plum-700 hover:text-blush-600",
  paragraphStrong: "text-[11px] font-semibold text-plum-400",
  containerRow4: "flex items-center justify-between",
  textStrong: "font-display font-semibold text-blush-600",
  buttonPill:
    "flex min-h-[36px] items-center rounded-full bg-blush-400 px-3.5 text-xs font-bold text-white transition hover:bg-blush-500 active:scale-95 sm:min-h-0 sm:py-1.5",
  containerRow5:
    "no-scrollbar -mx-1 flex shrink-0 snap-x gap-2 overflow-x-auto px-1 py-2.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:py-3",
  buttonPill2:
    "flex min-h-[40px] shrink-0 snap-start items-center whitespace-nowrap rounded-full bg-white px-3.5 text-xs font-bold text-plum-600 shadow-soft transition hover:text-blush-600 disabled:opacity-50 sm:min-h-0 sm:px-3 sm:py-1.5",
  formRow: "flex shrink-0 gap-2 pb-[env(safe-area-inset-bottom)]",
  inputPill:
    "min-h-[52px] min-w-0 flex-1 rounded-full border border-blush-100 bg-white px-5 text-base font-medium text-plum-900 outline-none placeholder:text-plum-300 focus:border-blush-300 sm:min-h-0 sm:py-3 sm:text-sm",
  buttonPill3:
    "min-h-[52px] shrink-0 rounded-full bg-sage-300 px-5 font-bold text-sage-900 shadow-soft transition hover:bg-sage-200 disabled:opacity-50 sm:min-h-0 sm:px-6 sm:py-3",
} as const;

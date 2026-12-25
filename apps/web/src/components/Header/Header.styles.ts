export const styles = {
  root: "sticky top-0 z-40 bg-cream/90 backdrop-blur",
  container: "mx-auto max-w-7xl px-6 pb-2 pt-3 sm:pt-4",
  containerRow: "flex items-center gap-3",
  containerRow2: "ms-auto flex items-center gap-2 sm:gap-3",
  linkPill:
    "hidden shrink-0 items-center gap-1.5 rounded-full bg-sage-300 px-4 py-2.5 text-sm font-bold text-sage-900 shadow-soft transition hover:bg-sage-200 md:flex",
  icon: "h-4 w-4",
  buttonPill:
    "relative flex h-11 min-w-[44px] shrink-0 items-center justify-center rounded-full bg-white px-3 text-lg shadow-soft transition hover:shadow-card",
  textStrong: "hidden text-sm font-bold text-plum-600 lg:inline",
  textPill:
    "absolute -end-1 -top-1 min-w-[18px] rounded-full bg-blush-400 px-1 text-center text-[11px] font-bold leading-[18px] text-white ring-2 ring-cream",
  containerRow3: "hidden shrink-0 items-center gap-3 md:flex",
  linkStrong: "text-sm font-bold text-plum-600 hover:text-blush-600",
  buttonStrong: "text-sm font-semibold text-plum-400 hover:text-plum-600",
  linkPill2:
    "rounded-full bg-blush-400 px-4 py-2.5 text-sm font-bold text-white shadow-soft transition hover:bg-blush-500",
  formPill:
    "mt-3 flex items-center gap-1.5 rounded-full bg-white py-1.5 pe-1.5 ps-3.5 shadow-card sm:gap-2 sm:ps-4",
  icon2: "h-5 w-5 shrink-0 text-blush-400",
  inputStrong:
    "min-h-[40px] w-full min-w-0 bg-transparent text-base font-semibold text-plum-900 outline-none placeholder:text-plum-300 sm:text-[15px]",
  linkPill3:
    "flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-sage-50 px-3 py-2.5 text-xs font-bold text-sage-700 transition hover:bg-sage-100 sm:px-3.5",
  icon3: "h-3.5 w-3.5",
  buttonPill2:
    "hidden shrink-0 rounded-full bg-blush-400 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blush-500 sm:block",
  nav: "mx-auto max-w-7xl px-6",
  containerRow4:
    "no-scrollbar -mx-6 flex gap-1 overflow-x-auto px-6 pb-2 text-sm font-semibold text-plum-500 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0",
  linkPill4:
    "flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-full px-3 transition hover:bg-white hover:text-blush-600",
  linkPill5:
    "flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-full px-3 font-bold text-blush-600 transition hover:bg-white",
  linkPill6:
    "flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-full px-3 transition hover:bg-white md:hidden",
} as const;

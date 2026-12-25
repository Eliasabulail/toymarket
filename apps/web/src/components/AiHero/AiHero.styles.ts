export const styles = {
  root: "relative z-[2] mx-auto mt-5 max-w-2xl",
  formCard: "flex overflow-hidden rounded-full bg-white p-1.5 shadow-card",
  inputRow:
    "min-h-[48px] min-w-0 flex-1 bg-transparent px-4 text-base font-semibold text-plum-900 outline-none placeholder:text-plum-300",
  buttonPill:
    "flex shrink-0 items-center gap-1.5 rounded-full bg-sage-300 px-4 font-bold text-sage-900 transition hover:bg-sage-200 sm:px-5",
  icon: "h-4 w-4",
  containerRow:
    "no-scrollbar -mx-6 mt-3 flex snap-x gap-2 overflow-x-auto scroll-px-6 px-6 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0",
  linkPill:
    "flex min-h-[40px] shrink-0 snap-start items-center whitespace-nowrap rounded-full bg-white/85 px-3.5 text-xs font-bold text-plum-600 shadow-soft transition hover:bg-white sm:min-h-0 sm:py-1.5",
} as const;

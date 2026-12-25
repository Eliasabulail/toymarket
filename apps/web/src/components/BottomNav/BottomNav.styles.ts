export const styles = {
  rootOverlay: "fixed inset-x-5 bottom-5 z-40 rounded-[34px] bg-white/95 shadow-nav backdrop-blur md:hidden",
  containerGrid: "mx-auto grid max-w-md grid-cols-5 px-2.5 pb-3 pt-3.5",
  linkRow: "relative flex flex-col items-center justify-end",
  textRow:
    "-mt-9 mb-1.5 flex h-[62px] w-[62px] items-center justify-center rounded-full border-[5px] border-cream bg-gradient-to-br from-sage-300 to-[#7fc8bc] text-white shadow-fab transition active:scale-95",
  icon: "h-[26px] w-[26px]",
  textStrong: "text-[11.5px] font-bold leading-none text-sage-700",
  linkRow2:
    "relative flex min-h-[44px] flex-col items-center justify-center gap-1 transition active:scale-95 ",
  link: "text-blush-600",
  link2: "text-plum-400",
  text: "relative",
  textPill:
    "absolute -end-3 -top-1.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-blush-400 px-1 text-[10.5px] font-bold text-white ring-2 ring-white",
  textStrong2: "text-[11.5px] font-bold leading-none",
  text2: "h-[5px] w-[5px] rounded-full bg-blush-400",
} as const;

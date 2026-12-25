export const styles = {
  rootGrid: "grid gap-4 sm:gap-6 lg:grid-cols-[220px_1fr]",
  buttonCard:
    "flex min-h-[48px] items-center justify-between rounded-3xl bg-white px-5 font-bold text-plum-600 shadow-card lg:hidden",
  aside: "block",
  aside2: "hidden",
  asideCard: " space-y-5 rounded-3xl bg-white p-5 shadow-card lg:sticky lg:top-32 lg:block lg:self-start",
  paragraphStrong: "mb-2 text-sm font-bold text-plum-600",
  select:
    "min-h-[48px] w-full rounded-2xl border border-blush-100 bg-cream px-4 text-base lg:min-h-0 lg:py-2 lg:text-sm",
  containerRow: "flex flex-wrap gap-1.5",
  buttonPill:
    "flex min-h-[40px] items-center rounded-full px-3.5 text-xs font-bold transition lg:min-h-0 lg:px-3 lg:py-1.5 ",
  button: "bg-sage-300 text-sage-900 shadow-soft",
  button2: "bg-cream text-plum-500 hover:text-blush-600",
  buttonPill2:
    "flex min-h-[40px] items-center rounded-full px-3.5 text-xs font-semibold ring-1 lg:min-h-0 lg:px-3 lg:py-1 ",
  button3: "bg-blush-400 text-white shadow-soft",
  button4: "ring-blush-100 hover:bg-cream",
  container: "space-y-1.5 text-sm",
  labelRow: "flex min-h-[44px] cursor-pointer items-center gap-2.5 lg:min-h-0",
  input: "h-5 w-5 accent-blush-400",
  labelRow2: "flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm font-medium lg:min-h-0",
  linkPill:
    "flex min-h-[48px] items-center justify-center rounded-full bg-sage-300 text-center text-sm font-bold text-sage-900 shadow-soft transition hover:bg-sage-200 lg:min-h-0 lg:py-2.5",
  paragraphCentered: "py-10 text-center font-semibold text-red-600",
  paragraphStrong2: "mb-3 text-sm font-semibold text-plum-400",
} as const;

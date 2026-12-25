export const styles = {
  rootRow:
    "fixed inset-x-4 bottom-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom)+0.75rem)] z-40 mx-auto flex max-w-md items-center gap-3 rounded-3xl bg-plum-900 px-5 py-3 text-white shadow-lg md:inset-x-auto md:bottom-4 md:end-4",
  paragraphRow: "flex-1 text-sm font-semibold",
  buttonPill: "flex min-h-[44px] shrink-0 items-center rounded-full bg-blush-400 px-4 text-sm font-bold",
  buttonRow: "flex h-11 w-11 shrink-0 items-center justify-center text-lg leading-none",
} as const;

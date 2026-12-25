export const styles = {
  rootRow:
    "no-scrollbar -mx-6 flex snap-x gap-2 overflow-x-auto scroll-px-6 px-6 py-1 sm:mx-0 sm:flex-wrap sm:px-0",
  chipBase:
    "flex min-h-[40px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-4 text-[13.5px] font-bold transition active:scale-95 ",
  chipActive: "bg-sage-300 text-sage-900 shadow-soft",
  chipIdle: "bg-white text-plum-500 shadow-soft hover:text-blush-600",
} as const;

export function chipClassName(on: boolean) {
  return `${styles.chipBase}${on ? styles.chipActive : styles.chipIdle}`;
}

export function useLoadingScreen() {
  const items = Array.from({ length: 8 }, (_, i) => i);
  return { items };
}

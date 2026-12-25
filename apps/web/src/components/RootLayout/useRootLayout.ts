import { getLocale } from "@/lib/locale-server";

export async function getRootLayoutData() {
  const locale = await getLocale();
  return { locale };
}

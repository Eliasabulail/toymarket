import { getServerDict } from "@/lib/locale-server";

export async function getOfflineScreenData() {
  const { t } = await getServerDict();

  return { t };
}

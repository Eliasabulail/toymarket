import { getServerDict } from "@/lib/locale-server";

export async function getNotFoundScreenData() {
  const { t } = await getServerDict();

  return { t };
}

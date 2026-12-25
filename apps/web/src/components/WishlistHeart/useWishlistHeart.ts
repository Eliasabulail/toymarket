import { useRouter } from "next/navigation";
import { useState, type MouseEvent } from "react";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { useLocale } from "@/components/LocaleProvider";
import { useAuth } from "@/stores/auth";

export function useWishlistHeart({ productId }: { productId: string }) {
  const router = useRouter();
  const token = useAuth((s) => s.token);
  const { t } = useLocale();
  const [saved, setSaved] = useState(false);

  const toggleSaved = async (e: MouseEvent) => {
    e.preventDefault();
    if (!token) {
      router.push("/login");
      return;
    }
    try {
      if (saved) await accountAdapter.removeWishlist(token, productId);
      else await accountAdapter.addWishlist(token, productId);
      setSaved(!saved);
    } catch {
      /* keep state */
    }
  };

  return { t, saved, toggleSaved };
}

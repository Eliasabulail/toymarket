"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { ProductGrid } from "@/components/ProductCard";
import { EmptyState } from "@/components/ui";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { productTitle } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function WishlistPage() {
  const { locale, t } = useLocale();
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const wishlist = useQuery({
    queryKey: queryKeys.wishlist(token),
    queryFn: () => accountAdapter.wishlist(token!),
    enabled: Boolean(token),
  });
  const remove = useMutation({
    mutationFn: (productId: string) => accountAdapter.removeWishlist(token!, productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.wishlist() }),
  });

  if (wishlist.isLoading)
    return <p className="py-10 text-center font-semibold text-plum-400">{t.common.loading}</p>;
  if (!wishlist.data?.length) {
    return (
      <EmptyState emoji="❤️" title={t.account.noWishlist}>
        <p>{t.account.noWishlistBody}</p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-full bg-blush-400 px-5 py-2.5 font-bold text-white shadow-soft transition hover:bg-blush-500"
        >
          {t.account.discover}
        </Link>
      </EmptyState>
    );
  }
  return (
    <div>
      <ProductGrid products={wishlist.data} />
      <div className="mt-4 flex flex-wrap gap-2">
        {wishlist.data.map((p) => (
          <button
            key={p.id}
            onClick={() => remove.mutate(p.id)}
            className="rounded-full bg-white px-3.5 py-2 text-xs font-bold text-plum-500 shadow-soft ring-1 ring-blush-100 transition hover:bg-red-50 hover:text-red-700"
          >
            ✕ {t.account.removeFromWishlist} {productTitle(p, locale).slice(0, 32)}…
          </button>
        ))}
      </div>
    </div>
  );
}

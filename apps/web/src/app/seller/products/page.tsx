"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";

import { EmptyState, ProductImage, StatusBadge } from "@/components/ui";
import { formatMoney } from "@/lib/models/format";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { fmt, productTitle } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function SellerProductsPage() {
  const { locale, t } = useLocale();
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const products = useQuery({
    queryKey: queryKeys.sellerProducts(token),
    queryFn: () => sellerAdapter.sellerProducts(token!),
    enabled: Boolean(token),
  });
  const remove = useMutation({
    mutationFn: (id: string) => sellerAdapter.deleteProduct(token!, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.sellerProducts() }),
  });

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{t.seller.yourProducts}</h2>
        <Link
          href="/seller/products/new"
          className="rounded-full bg-blush-400 px-5 py-2.5 font-bold text-white shadow-soft transition hover:bg-blush-500"
        >
          + {t.seller.addProductAi}
        </Link>
      </div>
      {products.isLoading && (
        <p className="py-10 text-center font-semibold text-plum-400">{t.common.loading}</p>
      )}
      {products.data?.length === 0 && (
        <EmptyState emoji="🧸" title={t.seller.noProducts}>
          <p>{t.seller.noProductsBody}</p>
        </EmptyState>
      )}
      <div className="space-y-3">
        {(products.data ?? []).map((p) => (
          <article
            key={p.id}
            className="flex flex-wrap items-center gap-4 rounded-3xl bg-white p-5 shadow-card"
          >
            <ProductImage
              imageUrl={p.imageUrl}
              gradient={p.gradient}
              emoji={p.emoji}
              alt={productTitle(p, locale)}
              className="h-16 w-16 shrink-0 rounded-2xl"
              emojiClassName="text-4xl"
            />
            <div className="min-w-0 flex-1">
              <Link
                href={`/product/${p.slug}`}
                className="line-clamp-1 font-bold text-plum-700 hover:text-blush-600"
              >
                {productTitle(p, locale)}
              </Link>
              <p className="text-sm text-plum-400">
                {p.categorySlug.replaceAll("-", " ")} ·{" "}
                {p.isDigital ? `⚡ ${t.product.digitalDownload}` : `📦 ${t.product.physicalProduct}`} ·{" "}
                {fmt(t.common.sold, { count: p.soldCount.toLocaleString() })} ·{" "}
                {fmt(t.common.inStock, { count: p.stock })} · ★ {p.rating || "—"}
              </p>
            </div>
            <div className="text-end">
              <p className="text-lg font-bold text-blush-600">{formatMoney(p.priceCents)}</p>
              {p.compareAtCents && (
                <p className="text-sm text-plum-300 line-through">{formatMoney(p.compareAtCents)}</p>
              )}
            </div>
            <StatusBadge status={p.status} locale={locale} />
            <div className="flex gap-2">
              <Link
                href={`/seller/products/${p.id}`}
                className="rounded-full bg-cream px-4 py-2 text-sm font-bold text-plum-600 ring-1 ring-blush-100 transition hover:text-blush-600"
              >
                {t.common.edit}
              </Link>
              <button
                onClick={() => {
                  if (confirm(`${t.seller.confirmDelete} "${productTitle(p, locale)}"`)) remove.mutate(p.id);
                }}
                className="rounded-full px-4 py-2 text-sm font-bold text-red-600 ring-1 ring-red-200 transition hover:bg-red-50"
              >
                {t.common.delete}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { AGE_BUCKETS } from "@toymarket/shared";
import { ProductGrid, ProductGridSkeleton } from "@/components/ProductCard";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import type { ProductQuery } from "@/lib/models/catalog";
import { fmt, shopName } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { queryKeys } from "@/lib/query-keys";

/** Toys listing with filters: age, price, rating, seller, shipping, type. */
export function Listing({ initial }: { initial: ProductQuery }) {
  const { locale, t } = useLocale();
  const SORTS = [
    { value: "relevance", label: t.search.sortRelevance },
    { value: "sold", label: t.search.sortSold },
    { value: "price-asc", label: t.search.sortPriceAsc },
    { value: "price-desc", label: t.search.sortPriceDesc },
    { value: "rating", label: t.search.sortRating },
    { value: "discount", label: t.search.sortDiscount },
  ];
  const [sort, setSort] = useState(initial.sort ?? "relevance");
  const [maxPrice, setMaxPrice] = useState<string>(initial.maxPrice ? String(initial.maxPrice) : "");
  const [minRating, setMinRating] = useState<number>(initial.minRating ?? 0);
  const [freeShipping, setFreeShipping] = useState(Boolean(initial.freeShipping));
  const [type, setType] = useState<string>(
    initial.digital == null ? "all" : initial.digital ? "digital" : "physical",
  );
  const [shop, setShop] = useState(initial.shop ?? "");
  const [age, setAge] = useState<string>(initial.age ?? "");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const shops = useQuery({ queryKey: queryKeys.shops(), queryFn: () => catalogAdapter.shops() });
  const query: ProductQuery = {
    ...initial,
    sort,
    maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    minRating: minRating || undefined,
    freeShipping: freeShipping || undefined,
    digital: type === "all" ? undefined : type === "digital",
    shop: shop || undefined,
    age: age || undefined,
    limit: 60,
  };
  const products = useQuery({
    queryKey: queryKeys.products(query),
    queryFn: () => catalogAdapter.products(query),
  });

  return (
    <div className="grid gap-4 sm:gap-6 lg:grid-cols-[220px_1fr]">
      <button
        type="button"
        onClick={() => setFiltersOpen((v) => !v)}
        aria-expanded={filtersOpen}
        className="flex min-h-[48px] items-center justify-between rounded-3xl bg-white px-5 font-bold text-plum-600 shadow-card lg:hidden"
      >
        <span>🎛️ {t.search.filtersSort}</span>
        <span aria-hidden>{filtersOpen ? "▲" : "▼"}</span>
      </button>
      <aside
        className={`${filtersOpen ? "block" : "hidden"} space-y-5 rounded-3xl bg-white p-5 shadow-card lg:sticky lg:top-32 lg:block lg:self-start`}
      >
        <div>
          <p className="mb-2 text-sm font-bold text-plum-600">{t.search.sortBy}</p>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="min-h-[48px] w-full rounded-2xl border border-blush-100 bg-cream px-4 text-base lg:min-h-0 lg:py-2 lg:text-sm"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-plum-600">{t.search.age}</p>
          <div className="flex flex-wrap gap-1.5">
            {["", ...AGE_BUCKETS].map((bucket) => (
              <button
                key={bucket || "all"}
                onClick={() => setAge(bucket)}
                aria-pressed={age === bucket}
                className={`flex min-h-[40px] items-center rounded-full px-3.5 text-xs font-bold transition lg:min-h-0 lg:px-3 lg:py-1.5 ${age === bucket ? "bg-sage-300 text-sage-900 shadow-soft" : "bg-cream text-plum-500 hover:text-blush-600"}`}
              >
                {bucket ? fmt(t.common.years, { range: bucket.replace("-", "–") }) : t.common.allAges}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-plum-600">{t.search.maxPrice}</p>
          <input
            type="number"
            min={1}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder={t.search.noLimit}
            className="min-h-[48px] w-full rounded-2xl border border-blush-100 bg-cream px-4 text-base lg:min-h-0 lg:py-2 lg:text-sm"
          />
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-plum-600">{t.search.rating}</p>
          <div className="flex flex-wrap gap-1.5">
            {[0, 4.5, 4.7, 4.9].map((r) => (
              <button
                key={r}
                onClick={() => setMinRating(r)}
                className={`flex min-h-[40px] items-center rounded-full px-3.5 text-xs font-semibold ring-1 lg:min-h-0 lg:px-3 lg:py-1 ${minRating === r ? "bg-blush-400 text-white shadow-soft" : "ring-blush-100 hover:bg-cream"}`}
              >
                {r === 0 ? t.search.any : fmt(t.search.ratingUp, { rating: r })}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-plum-600">{t.search.productType}</p>
          <div className="space-y-1.5 text-sm">
            {[
              { value: "all", label: t.search.allProducts },
              { value: "digital", label: `⚡ ${t.search.digital}` },
              { value: "physical", label: `📦 ${t.search.physical}` },
            ].map((t) => (
              <label
                key={t.value}
                className="flex min-h-[44px] cursor-pointer items-center gap-2.5 lg:min-h-0"
              >
                <input
                  type="radio"
                  name="type"
                  className="h-5 w-5 accent-blush-400"
                  checked={type === t.value}
                  onChange={() => setType(t.value)}
                />
                {t.label}
              </label>
            ))}
          </div>
        </div>
        <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm font-medium lg:min-h-0">
          <input
            type="checkbox"
            className="h-5 w-5 accent-blush-400"
            checked={freeShipping}
            onChange={(e) => setFreeShipping(e.target.checked)}
          />
          {t.search.freeShippingOnly}
        </label>
        <div>
          <p className="mb-2 text-sm font-bold text-plum-600">{t.search.seller}</p>
          <select
            value={shop}
            onChange={(e) => setShop(e.target.value)}
            className="min-h-[48px] w-full rounded-2xl border border-blush-100 bg-cream px-4 text-base lg:min-h-0 lg:py-2 lg:text-sm"
          >
            <option value="">{t.search.allSellers}</option>
            {(shops.data ?? []).map((s) => (
              <option key={s.id} value={s.slug}>
                {shopName(s, locale)}
              </option>
            ))}
          </select>
        </div>
        <Link
          href="/chat"
          className="flex min-h-[48px] items-center justify-center rounded-full bg-sage-300 text-center text-sm font-bold text-sage-900 shadow-soft transition hover:bg-sage-200 lg:min-h-0 lg:py-2.5"
        >
          ✨ {t.search.askAiInstead}
        </Link>
      </aside>

      <section>
        {products.isLoading && <ProductGridSkeleton />}
        {products.isError && (
          <p className="py-10 text-center font-semibold text-red-600">{t.search.loadError}</p>
        )}
        {products.data && (
          <>
            <p className="mb-3 text-sm font-semibold text-plum-400">
              {fmt(t.common.productsCount, { count: products.data.length })}
            </p>
            <ProductGrid products={products.data} />
          </>
        )}
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import { AGE_BUCKETS } from "@toymarket/shared";
import { ProductGrid } from "@/components/ProductGrid";
import { ProductGridSkeleton } from "@/components/ProductGridSkeleton";
import { type ProductQuery } from "@/lib/models/catalog";
import { styles } from "./Listing.styles";
import { useListing } from "./useListing";

export function Listing({ initial }: { initial: ProductQuery }) {
  const {
    locale,
    t,
    SORTS,
    sort,
    setSort,
    maxPrice,
    setMaxPrice,
    minRating,
    setMinRating,
    freeShipping,
    setFreeShipping,
    type,
    setType,
    shop,
    setShop,
    age,
    setAge,
    filtersOpen,
    setFiltersOpen,
    shops,
    products,
    fmt,
    shopName,
  } = useListing({ initial });
  return (
    <div className={styles.rootGrid}>
      <button
        type="button"
        onClick={() => setFiltersOpen((v) => !v)}
        aria-expanded={filtersOpen}
        className={styles.buttonCard}
      >
        <span>🎛️ {t.search.filtersSort}</span>
        <span aria-hidden>{filtersOpen ? "▲" : "▼"}</span>
      </button>
      <aside className={`${filtersOpen ? styles.aside : styles.aside2}${styles.asideCard}`}>
        <div>
          <p className={styles.paragraphStrong}>{t.search.sortBy}</p>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className={styles.select}>
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <p className={styles.paragraphStrong}>{t.search.age}</p>
          <div className={styles.containerRow}>
            {["", ...AGE_BUCKETS].map((bucket) => (
              <button
                key={bucket || "all"}
                onClick={() => setAge(bucket)}
                aria-pressed={age === bucket}
                className={`${styles.buttonPill}${age === bucket ? styles.button : styles.button2}`}
              >
                {bucket ? fmt(t.common.years, { range: bucket.replace("-", "–") }) : t.common.allAges}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className={styles.paragraphStrong}>{t.search.maxPrice}</p>
          <input
            type="number"
            min={1}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder={t.search.noLimit}
            className={styles.select}
          />
        </div>
        <div>
          <p className={styles.paragraphStrong}>{t.search.rating}</p>
          <div className={styles.containerRow}>
            {[0, 4.5, 4.7, 4.9].map((r) => (
              <button
                key={r}
                onClick={() => setMinRating(r)}
                className={`${styles.buttonPill2}${minRating === r ? styles.button3 : styles.button4}`}
              >
                {r === 0 ? t.search.any : fmt(t.search.ratingUp, { rating: r })}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className={styles.paragraphStrong}>{t.search.productType}</p>
          <div className={styles.container}>
            {[
              { value: "all", label: t.search.allProducts },
              { value: "digital", label: `⚡ ${t.search.digital}` },
              { value: "physical", label: `📦 ${t.search.physical}` },
            ].map((t) => (
              <label key={t.value} className={styles.labelRow}>
                <input
                  type="radio"
                  name="type"
                  className={styles.input}
                  checked={type === t.value}
                  onChange={() => setType(t.value)}
                />
                {t.label}
              </label>
            ))}
          </div>
        </div>
        <label className={styles.labelRow2}>
          <input
            type="checkbox"
            className={styles.input}
            checked={freeShipping}
            onChange={(e) => setFreeShipping(e.target.checked)}
          />
          {t.search.freeShippingOnly}
        </label>
        <div>
          <p className={styles.paragraphStrong}>{t.search.seller}</p>
          <select value={shop} onChange={(e) => setShop(e.target.value)} className={styles.select}>
            <option value="">{t.search.allSellers}</option>
            {(shops.data ?? []).map((s) => (
              <option key={s.id} value={s.slug}>
                {shopName(s, locale)}
              </option>
            ))}
          </select>
        </div>
        <Link href="/chat" className={styles.linkPill}>
          ✨ {t.search.askAiInstead}
        </Link>
      </aside>

      <section>
        {products.isLoading && <ProductGridSkeleton />}
        {products.isError && <p className={styles.paragraphCentered}>{t.search.loadError}</p>}
        {products.data && (
          <>
            <p className={styles.paragraphStrong2}>
              {fmt(t.common.productsCount, { count: products.data.length })}
            </p>
            <ProductGrid products={products.data} />
          </>
        )}
      </section>
    </div>
  );
}

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { type ProductQuery } from "@/lib/models/catalog";
import { fmt, shopName } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { queryKeys } from "@/lib/query-keys";

export function useListing({ initial }: { initial: ProductQuery }) {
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

  return {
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
    query,
    products,
    fmt,
    shopName,
  };
}

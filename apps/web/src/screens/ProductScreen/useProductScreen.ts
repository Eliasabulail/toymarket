import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { discountPercent } from "@toymarket/shared";
import { formatMoney } from "@/lib/models/format";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { ageLabel, fmt, productDescription, productTitle, shopName, shopTagline } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import { useCart } from "@/stores/cart";

export function useProductScreen({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { locale, t } = useLocale();
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const add = useCart((s) => s.add);
  const setDrawerOpen = useCart((s) => s.setDrawerOpen);
  const [quantity, setQuantity] = useState(1);
  const [personalization, setPersonalization] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: "", body: "" });
  const detail = useQuery({
    queryKey: queryKeys.product(slug),
    queryFn: () => catalogAdapter.product(slug),
  });
  const wishlist = useMutation({
    mutationFn: () => accountAdapter.addWishlist(token!, detail.data!.product.id),
    onSuccess: () => setNotice(t.common.savedWishlist),
    onError: (e) => setNotice(e instanceof Error ? e.message : t.common.couldNotSave),
  });
  const review = useMutation({
    mutationFn: () =>
      accountAdapter.createReview(token!, { productId: detail.data!.product.id, ...reviewForm }),
    onSuccess: () => {
      setNotice(t.product.reviewThanks);
      setReviewForm({ rating: 5, title: "", body: "" });
      queryClient.invalidateQueries({ queryKey: queryKeys.product(slug) });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.product.reviewError),
  });
  const { product, shop, reviews, related } = detail.data ?? ({} as NonNullable<typeof detail.data>);
  const discount = product ? discountPercent(product) : null;
  const title = product ? productTitle(product, locale) : "";
  const buyNow = () => {
    add(product, personalization, quantity);
    setDrawerOpen(false);
    router.push("/checkout");
  };
  const toggleWishlist = () => (token ? wishlist.mutate() : router.push("/login"));

  return {
    slug,
    router,
    queryClient,
    locale,
    t,
    token,
    user,
    add,
    setDrawerOpen,
    quantity,
    setQuantity,
    personalization,
    setPersonalization,
    notice,
    setNotice,
    galleryIndex,
    setGalleryIndex,
    reviewForm,
    setReviewForm,
    detail,
    wishlist,
    review,
    product,
    shop,
    reviews,
    related,
    discount,
    title,
    buyNow,
    toggleWishlist,
    formatMoney,
    ageLabel,
    fmt,
    productDescription,
    shopName,
    shopTagline,
  };
}

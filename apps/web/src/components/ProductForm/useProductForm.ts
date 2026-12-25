import type { Product } from "@toymarket/shared";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { categoryName } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import { GRADIENTS } from "./ProductForm.constants";

export function useProductForm({ existing }: { existing?: Product }) {
  const { locale, t } = useLocale();
  const router = useRouter();
  const token = useAuth((s) => s.token);
  const categories = useQuery({
    queryKey: queryKeys.categories(),
    queryFn: () => catalogAdapter.categories(),
  });
  const [keywords, setKeywords] = useState("");
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: existing?.title ?? "",
    titleAr: existing?.titleAr ?? "",
    description: existing?.description ?? "",
    descriptionAr: existing?.descriptionAr ?? "",
    categorySlug: existing?.categorySlug ?? "",
    ageMin: existing?.ageMin ?? 0,
    ageMax: existing?.ageMax ?? 12,
    safetyBadge: existing?.safetyBadge ?? "",
    imageUrl: existing?.imageUrl ?? "",
    priceUsd: existing ? String(existing.priceCents / 100) : "",
    compareAtUsd: existing?.compareAtCents ? String(existing.compareAtCents / 100) : "",
    stock: existing?.stock ?? 100,
    emoji: existing?.emoji ?? "🧸",
    gradient: existing?.gradient ?? GRADIENTS[0],
    isDigital: existing?.isDigital ?? false,
    deliveryDays: existing?.deliveryDays ?? 9,
    freeShipping: existing?.freeShipping ?? false,
    shippingUsd: existing ? String(existing.shippingCents / 100) : "2.99",
    tags: existing?.tags.join(", ") ?? "",
    personalize: (existing?.personalizationFields.length ?? 0) > 0,
  });
  useEffect(() => {
    if (!form.categorySlug && categories.data?.length) {
      setForm((f) => ({ ...f, categorySlug: categories.data[0]!.slug }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories.data]);
  const assist = useMutation({
    mutationFn: () =>
      sellerAdapter.listingAssist(token!, {
        keywords,
        categorySlug: form.categorySlug,
        priceUsd: form.priceUsd ? parseFloat(form.priceUsd) : undefined,
      }),
    onSuccess: (result) => {
      setForm((f) => ({
        ...f,
        title: result.title,
        description: result.description,
        tags: result.tags.join(", "),
      }));
      setAiNote(`🤖 ${result.mode === "openrouter" ? t.seller.aiGenerated : t.seller.aiDemoGenerated}`);
    },
    onError: (e) => setError(e instanceof Error ? e.message : t.seller.aiAssistError),
  });
  const save = useMutation({
    mutationFn: () => {
      const body = {
        title: form.title,
        titleAr: form.titleAr.trim() || undefined,
        description: form.description,
        descriptionAr: form.descriptionAr.trim() || undefined,
        categorySlug: form.categorySlug,
        ageMin: Number(form.ageMin),
        ageMax: Number(form.ageMax),
        safetyBadge: form.safetyBadge.trim() || undefined,
        imageUrl: form.imageUrl.trim() || null,
        priceCents: Math.round(parseFloat(form.priceUsd) * 100),
        compareAtCents: form.compareAtUsd ? Math.round(parseFloat(form.compareAtUsd) * 100) : null,
        stock: Number(form.stock),
        emoji: form.emoji,
        gradient: form.gradient,
        isDigital: form.isDigital,
        deliveryDays: form.isDigital ? 0 : Number(form.deliveryDays),
        freeShipping: form.freeShipping,
        shippingCents:
          form.isDigital || form.freeShipping ? 0 : Math.round(parseFloat(form.shippingUsd || "0") * 100),
        attributes: existing?.attributes ?? {},
        personalizationFields: form.personalize
          ? [
              {
                key: "name",
                label: "Name to print",
                type: "text",
                required: true,
                placeholder: "e.g. Sofia",
                maxLength: 30,
              },
              {
                key: "message",
                label: "Your message",
                type: "textarea",
                required: false,
                placeholder: "Write something from the heart…",
                maxLength: 200,
              },
            ]
          : [],
        tags: form.tags
          .split(",")
          .map((tag: string) => tag.trim())
          .filter(Boolean),
      };
      return existing
        ? sellerAdapter.updateProduct(token!, existing.id, body)
        : sellerAdapter.createProduct(token!, body);
    },
    onSuccess: () => router.push("/seller/products"),
    onError: (e) => setError(e instanceof Error ? e.message : t.seller.saveProductError),
  });

  return {
    locale,
    t,
    router,
    token,
    categories,
    keywords,
    setKeywords,
    aiNote,
    setAiNote,
    error,
    setError,
    form,
    setForm,
    assist,
    save,
    categoryName,
  };
}

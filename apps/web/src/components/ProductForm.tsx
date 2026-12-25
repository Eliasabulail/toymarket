"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Product } from "@toymarket/shared";
import { inputCls, labelCls } from "@/components/ui";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { categoryName } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

const GRADIENTS = [
  "from-pink-300 to-rose-400",
  "from-violet-300 to-fuchsia-400",
  "from-sky-300 to-teal-400",
  "from-emerald-300 to-green-400",
  "from-amber-300 to-orange-400",
  "from-rose-300 to-pink-400",
  "from-indigo-300 to-purple-400",
  "from-lime-300 to-emerald-400",
];

export function ProductForm({ existing }: { existing?: Product }) {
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
          .map((t) => t.trim())
          .filter(Boolean),
      };
      return existing
        ? sellerAdapter.updateProduct(token!, existing.id, body)
        : sellerAdapter.createProduct(token!, body);
    },
    onSuccess: () => router.push("/seller/products"),
    onError: (e) => setError(e instanceof Error ? e.message : t.seller.saveProductError),
  });

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        save.mutate();
      }}
    >
      {/* AI listing assistant */}
      <section className="rounded-[32px] bg-gradient-to-br from-sage-100 to-blush-100 p-6 shadow-card">
        <h2 className="font-semibold">🤖 {t.seller.aiAssist}</h2>
        <p className="mt-1 text-sm font-medium text-plum-500">{t.seller.aiAssistNote}</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            className="min-h-[48px] flex-1 rounded-full border border-white bg-white px-5 py-2.5 text-sm font-medium text-plum-900 shadow-soft outline-none placeholder:text-plum-300"
            placeholder={t.seller.aiKeywords}
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
          />
          <button
            type="button"
            disabled={assist.isPending || keywords.trim().length < 3}
            onClick={() => assist.mutate()}
            className="rounded-full bg-sage-300 px-5 py-2.5 font-bold text-sage-900 shadow-soft transition hover:bg-sage-200 disabled:opacity-50"
          >
            {assist.isPending ? t.seller.aiGenerating : `✨ ${t.seller.aiGenerate}`}
          </button>
        </div>
        {aiNote && (
          <p className="mt-3 rounded-2xl bg-white/80 px-4 py-2.5 text-sm font-semibold text-plum-600">
            {aiNote}
          </p>
        )}
      </section>

      <section className="space-y-4 rounded-3xl bg-white p-5 shadow-card sm:p-6">
        <div>
          <label className={labelCls}>{t.seller.productTitle} *</label>
          <input
            required
            className={inputCls}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>{t.seller.productTitleAr}</label>
          <input
            className={inputCls}
            value={form.titleAr}
            onChange={(e) => setForm({ ...form, titleAr: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>{t.seller.productDescription} *</label>
          <textarea
            required
            rows={4}
            className={inputCls}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>{t.seller.productDescriptionAr}</label>
          <textarea
            rows={3}
            className={inputCls}
            value={form.descriptionAr}
            onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>{t.common.category}</label>
            <select
              className={inputCls}
              value={form.categorySlug}
              onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
            >
              {(categories.data ?? []).map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.emoji} {categoryName(c, locale)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>{t.seller.priceUsd} *</label>
            <input
              required
              type="number"
              step="0.01"
              min="0.01"
              className={inputCls}
              value={form.priceUsd}
              onChange={(e) => setForm({ ...form, priceUsd: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>{t.seller.compareAtUsd}</label>
            <input
              type="number"
              step="0.01"
              min="0"
              className={inputCls}
              value={form.compareAtUsd}
              onChange={(e) => setForm({ ...form, compareAtUsd: e.target.value })}
              placeholder={t.common.optional}
            />
          </div>
          <div>
            <label className={labelCls}>{t.seller.stock}</label>
            <input
              type="number"
              min="0"
              className={inputCls}
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className={labelCls}>{t.seller.emojiLabel}</label>
            <input
              className={inputCls}
              maxLength={8}
              value={form.emoji}
              onChange={(e) => setForm({ ...form, emoji: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>{t.seller.cardColor}</label>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {GRADIENTS.map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-label={g}
                  onClick={() => setForm({ ...form, gradient: g })}
                  className={`h-9 w-9 rounded-full bg-gradient-to-br ${g} ${form.gradient === g ? "ring-2 ring-blush-400 ring-offset-2" : ""}`}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>{t.seller.ageMin}</label>
            <input
              type="number"
              min="0"
              max="18"
              className={inputCls}
              value={form.ageMin}
              onChange={(e) => setForm({ ...form, ageMin: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className={labelCls}>{t.seller.ageMax}</label>
            <input
              type="number"
              min="0"
              max="18"
              className={inputCls}
              value={form.ageMax}
              onChange={(e) => setForm({ ...form, ageMax: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className={labelCls}>{t.seller.safetyBadge}</label>
            <input
              className={inputCls}
              value={form.safetyBadge}
              placeholder="EN71"
              onChange={(e) => setForm({ ...form, safetyBadge: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>{t.seller.imageUrl}</label>
          <input
            type="url"
            className={inputCls}
            value={form.imageUrl}
            placeholder="https://…"
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>{t.seller.tagsHelp}</label>
          <input
            className={inputCls}
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            placeholder={t.seller.tagsPlaceholder}
          />
        </div>
      </section>

      <section className="space-y-4 rounded-3xl bg-white p-5 shadow-card sm:p-6">
        <h2 className="font-bold">Delivery & payment type</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setForm({ ...form, isDigital: false })}
            className={`rounded-3xl p-5 text-start ring-1 transition ${!form.isDigital ? "bg-blush-50 ring-2 ring-blush-300" : "ring-blush-100 hover:bg-cream"}`}
          >
            <p className="font-bold text-plum-700">📦 {t.product.physicalProduct}</p>
            <p className="mt-1 text-sm font-medium text-plum-400">{t.seller.physicalDesc}</p>
          </button>
          <button
            type="button"
            onClick={() => setForm({ ...form, isDigital: true })}
            className={`rounded-3xl p-5 text-start ring-1 transition ${form.isDigital ? "bg-blush-50 ring-2 ring-blush-300" : "ring-blush-100 hover:bg-cream"}`}
          >
            <p className="font-bold text-plum-700">⚡ {t.product.digitalDownload}</p>
            <p className="mt-1 text-sm font-medium text-plum-400">{t.seller.digitalDesc}</p>
          </button>
        </div>
        {!form.isDigital && (
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className={labelCls}>{t.seller.deliveryDays}</label>
              <input
                type="number"
                min="1"
                max="90"
                className={inputCls}
                value={form.deliveryDays}
                onChange={(e) => setForm({ ...form, deliveryDays: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>{t.seller.shippingUsd}</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className={inputCls}
                value={form.shippingUsd}
                disabled={form.freeShipping}
                onChange={(e) => setForm({ ...form, shippingUsd: e.target.value })}
              />
            </div>
            <label className="flex items-end gap-2 pb-2.5 text-sm font-bold text-plum-600">
              <input
                type="checkbox"
                checked={form.freeShipping}
                onChange={(e) => setForm({ ...form, freeShipping: e.target.checked })}
              />
              {t.seller.freeShipping}
            </label>
          </div>
        )}
        <label className="flex items-center gap-2 text-sm font-bold text-plum-600">
          <input
            type="checkbox"
            checked={form.personalize}
            onChange={(e) => setForm({ ...form, personalize: e.target.checked })}
          />
          {t.seller.personalizable}
        </label>
      </section>

      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
      <button
        disabled={save.isPending}
        className="w-full rounded-full bg-blush-400 py-3.5 text-lg font-bold text-white shadow-soft transition hover:bg-blush-500 disabled:opacity-50"
      >
        {save.isPending ? t.common.saving : existing ? t.seller.saveChanges : t.seller.publishProduct}
      </button>
    </form>
  );
}

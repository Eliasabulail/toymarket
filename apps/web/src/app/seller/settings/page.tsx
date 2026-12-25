"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { inputCls, labelCls } from "@/components/ui";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { useLocale } from "@/lib/locale";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function SellerSettingsPage() {
  const { t } = useLocale();
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const shop = useQuery({
    queryKey: queryKeys.myShop(token),
    queryFn: () => sellerAdapter.myShop(token!),
    enabled: Boolean(token),
    retry: false,
  });
  const [form, setForm] = useState({
    name: "",
    nameAr: "",
    slug: "",
    tagline: "",
    taglineAr: "",
    brandColor: "#e88ca0",
  });
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (shop.data) {
      setForm({
        name: shop.data.name,
        nameAr: shop.data.nameAr ?? "",
        slug: shop.data.slug,
        tagline: shop.data.tagline,
        taglineAr: shop.data.taglineAr ?? "",
        brandColor: shop.data.brandColor,
      });
    }
  }, [shop.data]);

  const save = useMutation({
    mutationFn: () => sellerAdapter.updateShop(token!, form),
    onSuccess: () => {
      setNotice(t.seller.settingsSaved);
      queryClient.invalidateQueries({ queryKey: queryKeys.myShop() });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.seller.saveFailed),
  });

  if (shop.isLoading)
    return <p className="py-10 text-center font-semibold text-plum-400">{t.common.loading}</p>;
  if (!shop.data)
    return <p className="py-10 text-center font-semibold text-plum-400">{t.seller.noShopFound}</p>;

  return (
    <form
      className="mx-auto max-w-xl space-y-4 rounded-[32px] bg-white p-6 shadow-card sm:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        setNotice(null);
        save.mutate();
      }}
    >
      <h2 className="text-lg font-semibold">{t.seller.settingsTitle}</h2>
      <div>
        <label className={labelCls}>{t.sell.shopName}</label>
        <input
          required
          className={inputCls}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </div>
      <div>
        <label className={labelCls}>{t.sell.shopNameAr}</label>
        <input
          className={inputCls}
          value={form.nameAr}
          onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
        />
      </div>
      <div>
        <label className={labelCls}>{t.sell.shopUrl}</label>
        <div className="flex items-center gap-1 text-sm text-plum-400">
          {t.sell.shopUrlPrefix}
          <input
            required
            className={inputCls}
            value={form.slug}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase() })}
          />
        </div>
      </div>
      <div>
        <label className={labelCls}>{t.sell.tagline}</label>
        <input
          className={inputCls}
          maxLength={160}
          value={form.tagline}
          onChange={(e) => setForm({ ...form, tagline: e.target.value })}
        />
      </div>
      <div>
        <label className={labelCls}>{t.sell.taglineAr}</label>
        <input
          className={inputCls}
          maxLength={160}
          value={form.taglineAr}
          onChange={(e) => setForm({ ...form, taglineAr: e.target.value })}
        />
      </div>
      <div>
        <label className={labelCls}>{t.sell.brandColor}</label>
        <input
          type="color"
          className="h-11 w-24 cursor-pointer rounded-2xl border border-blush-100"
          value={form.brandColor}
          onChange={(e) => setForm({ ...form, brandColor: e.target.value })}
        />
      </div>
      {notice && (
        <p className="rounded-2xl bg-sage-50 px-4 py-2.5 text-sm font-semibold text-sage-900">{notice}</p>
      )}
      <button
        disabled={save.isPending}
        className="w-full rounded-full bg-blush-400 py-3 font-bold text-white shadow-soft transition hover:bg-blush-500 disabled:opacity-50"
      >
        {save.isPending ? t.common.saving : t.seller.saveSettings}
      </button>
    </form>
  );
}

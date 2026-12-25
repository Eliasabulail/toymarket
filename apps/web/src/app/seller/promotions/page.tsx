"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { EmptyState, inputCls, labelCls } from "@/components/ui";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { fmt } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function SellerPromotionsPage() {
  const { t } = useLocale();
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ code: "", percentOff: 10, description: "" });
  const [notice, setNotice] = useState<string | null>(null);

  const coupons = useQuery({
    queryKey: queryKeys.sellerCoupons(token),
    queryFn: () => sellerAdapter.sellerCoupons(token!),
    enabled: Boolean(token),
  });
  const create = useMutation({
    mutationFn: () => sellerAdapter.createCoupon(token!, form),
    onSuccess: (c) => {
      setNotice(fmt(t.seller.couponCreated, { code: c.code, percent: c.percentOff }));
      setForm({ code: "", percentOff: 10, description: "" });
      queryClient.invalidateQueries({ queryKey: queryKeys.sellerCoupons() });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : t.seller.couponError),
  });
  const remove = useMutation({
    mutationFn: (id: string) => sellerAdapter.deleteCoupon(token!, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.sellerCoupons() }),
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="h-fit rounded-3xl bg-white p-6 shadow-card">
        <h2 className="font-semibold">🎟️ {t.seller.createCouponTitle}</h2>
        <p className="mt-1 text-sm font-medium text-plum-400">{t.seller.couponNote}</p>
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setNotice(null);
            create.mutate();
          }}
        >
          <div>
            <label className={labelCls}>{t.seller.couponCode}</label>
            <input
              required
              className={inputCls}
              value={form.code}
              placeholder={t.seller.couponPlaceholder}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            />
          </div>
          <div>
            <label className={labelCls}>{t.seller.percentOff}</label>
            <input
              required
              type="number"
              min={1}
              max={90}
              className={inputCls}
              value={form.percentOff}
              onChange={(e) => setForm({ ...form, percentOff: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className={labelCls}>{t.seller.couponDescription}</label>
            <input
              className={inputCls}
              value={form.description}
              placeholder={t.seller.couponDescPlaceholder}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          {notice && (
            <p className="rounded-2xl bg-sage-50 px-4 py-2.5 text-sm font-semibold text-sage-900">{notice}</p>
          )}
          <button
            disabled={create.isPending}
            className="w-full rounded-full bg-blush-400 py-3 font-bold text-white shadow-soft transition hover:bg-blush-500 disabled:opacity-50"
          >
            {t.seller.createCoupon}
          </button>
        </form>
        <div className="mt-5 rounded-3xl bg-blush-50 p-4 text-sm font-semibold text-blush-700">
          ⚡ {t.seller.flashTip}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-semibold">{t.seller.yourCoupons}</h2>
        {coupons.data?.length === 0 && (
          <EmptyState emoji="🎟️" title={t.seller.noCoupons}>
            <p>{t.seller.noCouponsBody}</p>
          </EmptyState>
        )}
        <div className="space-y-3">
          {(coupons.data ?? []).map((c) => (
            <article key={c.id} className="flex items-center gap-4 rounded-3xl bg-white p-5 shadow-card">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blush-50 text-2xl">
                🎟️
              </div>
              <div className="flex-1">
                <p className="font-bold tracking-wide">
                  {c.code} <span className="text-blush-600">−{c.percentOff}%</span>
                </p>
                <p className="text-sm text-plum-400">{c.description || t.seller.shopCoupon}</p>
              </div>
              <button
                onClick={() => remove.mutate(c.id)}
                className="rounded-full px-4 py-2 text-sm font-bold text-red-600 ring-1 ring-red-200 transition hover:bg-red-50"
              >
                {t.common.delete}
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

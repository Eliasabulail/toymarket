"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mascot } from "@/components/Mascot";
import { inputCls, labelCls } from "@/components/ui";
import { fmt, shopName, statusLabel } from "@/lib/i18n";
import { useLocale } from "@/lib/locale";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

/** Become a seller: pitch + create-shop form (shop starts pending approval). */
export default function SellPage() {
  const { locale, t } = useLocale();
  const router = useRouter();
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const [form, setForm] = useState({
    name: "",
    nameAr: "",
    slug: "",
    tagline: "",
    taglineAr: "",
    brandColor: "#e88ca0",
  });
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState(false);

  const myShop = useQuery({
    queryKey: queryKeys.myShop(token),
    queryFn: () => sellerAdapter.myShop(token!),
    enabled: Boolean(token && user?.roles.includes("seller")),
    retry: false,
  });

  const create = useMutation({
    mutationFn: () => sellerAdapter.createShop(token!, form),
    onSuccess: () => setCreated(true),
    onError: (e) => setError(e instanceof Error ? e.message : t.sell.errorGeneric),
  });

  return (
    <div className="py-8">
      <section className="rounded-[32px] bg-gradient-to-br from-[#ffe0ec] to-[#e2f5e4] px-6 py-10 text-center shadow-lift sm:py-12">
        <Mascot className="mx-auto h-20 w-20" />
        <h1 className="mx-auto mt-2 max-w-2xl text-3xl font-semibold sm:text-4xl">{t.sell.title}</h1>
        <p className="mx-auto mt-3 max-w-xl font-medium text-plum-500">{t.sell.subtitle}</p>
        <div className="mx-auto mt-8 grid max-w-3xl gap-3 text-start sm:grid-cols-3">
          {[
            { icon: "🤖", title: t.sell.whyAiTitle, body: t.sell.whyAiBody },
            { icon: "💰", title: t.sell.whyCommissionTitle, body: t.sell.whyCommissionBody },
            { icon: "💵", title: t.sell.whyCodTitle, body: t.sell.whyCodBody },
          ].map((f) => (
            <div key={f.title} className="rounded-3xl bg-white/80 p-5 shadow-soft">
              <div className="text-3xl">{f.icon}</div>
              <p className="mt-2 font-bold text-plum-700">{f.title}</p>
              <p className="mt-1 text-sm font-medium text-plum-400">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-8 max-w-xl rounded-[32px] bg-white p-6 shadow-card sm:p-8">
        {!user ? (
          <div className="text-center">
            <h2 className="text-xl font-semibold">{t.sell.createSellerFirst}</h2>
            <p className="mt-1 text-sm font-medium text-plum-400">{t.sell.oneAccount}</p>
            <Link
              href="/signup?type=seller"
              className="mt-4 inline-block rounded-full bg-blush-400 px-6 py-3 font-bold text-white shadow-soft transition hover:bg-blush-500"
            >
              {t.auth.createSellerAccount}
            </Link>
            <p className="mt-3 text-sm text-plum-400">
              {t.sell.alreadyRegistered}{" "}
              <Link href="/login" className="font-bold text-blush-600 hover:underline">
                {t.common.login}
              </Link>
            </p>
          </div>
        ) : created ? (
          <div className="text-center">
            <div className="text-5xl">🎉</div>
            <h2 className="mt-3 text-xl font-semibold">{t.sell.createdTitle}</h2>
            <p className="mt-1 text-sm font-medium text-plum-400">{t.sell.createdBody}</p>
            <button
              onClick={() => router.push("/seller")}
              className="mt-4 rounded-full bg-blush-400 px-6 py-3 font-bold text-white shadow-soft transition hover:bg-blush-500"
            >
              {t.sell.goSellerCenter}
            </button>
          </div>
        ) : myShop.data ? (
          <div className="text-center">
            <h2 className="text-xl font-semibold">
              {fmt(t.sell.alreadyHaveShop, { name: shopName(myShop.data, locale) })}
            </h2>
            <p className="mt-1 text-sm font-medium text-plum-400">
              {fmt(t.sell.statusLine, { status: statusLabel(t, myShop.data.status) })}
            </p>
            <Link
              href="/seller"
              className="mt-4 inline-block rounded-full bg-blush-400 px-6 py-3 font-bold text-white shadow-soft transition hover:bg-blush-500"
            >
              {t.sell.goSellerCenter}
            </Link>
          </div>
        ) : (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setError(null);
              create.mutate();
            }}
          >
            <h2 className="text-xl font-semibold">{t.sell.createTitle}</h2>
            <div>
              <label className={labelCls}>{t.sell.shopName}</label>
              <input
                required
                className={inputCls}
                value={form.name}
                placeholder={t.sell.shopNamePlaceholder}
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value,
                    slug:
                      form.slug ||
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-|-$/g, ""),
                  })
                }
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
                value={form.tagline}
                maxLength={160}
                placeholder={t.sell.taglinePlaceholder}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>{t.sell.taglineAr}</label>
              <input
                className={inputCls}
                value={form.taglineAr}
                maxLength={160}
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
            {error && (
              <p className="rounded-2xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700">{error}</p>
            )}
            <button
              disabled={create.isPending}
              className="w-full rounded-full bg-blush-400 py-3 font-bold text-white shadow-soft transition hover:bg-blush-500 disabled:opacity-50"
            >
              {create.isPending ? t.sell.creating : t.sell.createButton}
            </button>
            <p className="text-xs font-medium text-plum-400">{t.sell.pendingNote}</p>
          </form>
        )}
      </section>
    </div>
  );
}

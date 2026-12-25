"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Mascot } from "@/components/Mascot";
import { inputCls, labelCls } from "@/components/ui";
import { authAdapter } from "@/lib/adapters/auth.adapter";
import { useLocale } from "@/lib/locale";
import { useAuth } from "@/stores/auth";

function SignupInner() {
  const { t } = useLocale();
  const router = useRouter();
  const params = useSearchParams();
  const setAuth = useAuth((s) => s.setAuth);
  const [form, setForm] = useState({
    displayName: "",
    email: "",
    password: "",
    accountType: (params.get("type") === "seller" ? "seller" : "buyer") as "buyer" | "seller",
  });
  const [error, setError] = useState<string | null>(null);

  const signup = useMutation({
    mutationFn: () => authAdapter.signup(form),
    onSuccess: ({ token, user }) => {
      setAuth(token, user);
      router.push(form.accountType === "seller" ? "/sell" : "/");
    },
    onError: (e) => setError(e instanceof Error ? e.message : t.auth.signupError),
  });

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="rounded-[32px] bg-white p-6 shadow-card sm:p-8">
        <Mascot className="mx-auto h-16 w-16" />
        <h1 className="text-center text-2xl font-semibold">{t.auth.signupTitle}</h1>
        <p className="mt-1 text-center text-sm font-medium text-plum-400">{t.auth.signupSubtitle}</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {[
            { value: "buyer" as const, label: `🧸 ${t.auth.buyerDesc}` },
            { value: "seller" as const, label: `🏪 ${t.auth.sellerDesc}` },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setForm({ ...form, accountType: option.value })}
              className={`rounded-3xl px-3 py-3 text-sm font-bold ring-1 transition ${
                form.accountType === option.value
                  ? "bg-blush-50 text-blush-600 ring-2 ring-blush-300"
                  : "ring-blush-100 hover:bg-cream"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            signup.mutate();
          }}
        >
          <div>
            <label className={labelCls}>{t.auth.displayName}</label>
            <input
              required
              className={inputCls}
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>{t.common.email}</label>
            <input
              type="email"
              required
              className={inputCls}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>
              {t.common.password} ({t.auth.passwordHint})
            </label>
            <input
              type="password"
              required
              minLength={6}
              className={inputCls}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          {error && (
            <p className="rounded-2xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700">{error}</p>
          )}
          <button
            disabled={signup.isPending}
            className="w-full rounded-full bg-blush-400 py-3 font-bold text-white shadow-soft transition hover:bg-blush-500 disabled:opacity-50"
          >
            {signup.isPending
              ? t.auth.creatingAccount
              : form.accountType === "seller"
                ? t.auth.createSellerAccount
                : t.common.createAccount}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-plum-400">
          {t.auth.haveAccount}{" "}
          <Link href="/login" className="font-bold text-blush-600 hover:underline">
            {t.common.login}
          </Link>
        </p>
      </div>
    </div>
  );
}

function SignupFallback() {
  const { t } = useLocale();
  return <p className="py-16 text-center font-semibold text-plum-400">{t.common.loading}</p>;
}

export default function SignupPage() {
  return (
    <Suspense fallback={<SignupFallback />}>
      <SignupInner />
    </Suspense>
  );
}

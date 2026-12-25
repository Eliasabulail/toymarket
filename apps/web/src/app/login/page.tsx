"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mascot } from "@/components/Mascot";
import { inputCls, labelCls } from "@/components/ui";
import { authAdapter } from "@/lib/adapters/auth.adapter";
import { useLocale } from "@/lib/locale";
import { useAuth } from "@/stores/auth";

const DEMO_EMAILS = [
  "buyer@demo.toymarket.app",
  "seller@demo.toymarket.app",
  "seller2@demo.toymarket.app",
  "admin@demo.toymarket.app",
];

export default function LoginPage() {
  const { t } = useLocale();
  const demoLabels = [
    `🧸 ${t.auth.demoBuyer}`,
    `🏪 ${t.auth.demoSeller}`,
    `🏪 ${t.auth.demoSeller} 2`,
    `👑 ${t.auth.demoAdmin}`,
  ];
  const router = useRouter();
  const setAuth = useAuth((s) => s.setAuth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const login = useMutation({
    mutationFn: (creds: { email: string; password: string }) => authAdapter.login(creds),
    onSuccess: ({ token, user }) => {
      setAuth(token, user);
      router.push(
        user.roles.includes("admin")
          ? "/platform"
          : user.roles.includes("seller")
            ? "/seller"
            : "/account/orders",
      );
    },
    onError: (e) => setError(e instanceof Error ? e.message : t.auth.loginError),
  });

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="rounded-[32px] bg-white p-6 shadow-card sm:p-8">
        <Mascot className="mx-auto h-16 w-16" />
        <h1 className="text-center text-2xl font-semibold">{t.auth.loginTitle}</h1>
        <p className="mt-1 text-center text-sm font-medium text-plum-400">{t.auth.loginSubtitle}</p>
        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            login.mutate({ email, password });
          }}
        >
          <div>
            <label className={labelCls}>{t.common.email}</label>
            <input
              type="email"
              required
              className={inputCls}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>{t.common.password}</label>
            <input
              type="password"
              required
              className={inputCls}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && (
            <p className="rounded-2xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700">{error}</p>
          )}
          <button
            disabled={login.isPending}
            className="w-full rounded-full bg-blush-400 py-3 font-bold text-white shadow-soft transition hover:bg-blush-500 disabled:opacity-50"
          >
            {login.isPending ? t.auth.loggingIn : t.common.login}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-plum-400">
          {t.auth.noAccount}{" "}
          <Link href="/signup" className="font-bold text-blush-600 hover:underline">
            {t.common.createAccount}
          </Link>
        </p>
        <div className="mt-6 border-t border-cream-200 pt-4">
          <p className="mb-2 text-sm font-bold text-plum-600">🧪 {t.auth.demoAccounts}</p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_EMAILS.map((email, i) => (
              <button
                key={email}
                onClick={() => login.mutate({ email, password: "demo1234" })}
                className="rounded-full px-3 py-2.5 text-sm font-bold text-plum-600 ring-1 ring-blush-100 transition hover:bg-blush-50"
              >
                {demoLabels[i]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

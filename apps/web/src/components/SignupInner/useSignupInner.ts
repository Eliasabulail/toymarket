import { useMutation } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { authAdapter } from "@/lib/adapters/auth.adapter";
import { useLocale } from "@/components/LocaleProvider";
import { useAuth } from "@/stores/auth";

export function useSignupInner() {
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

  return { t, router, params, setAuth, form, setForm, error, setError, signup };
}

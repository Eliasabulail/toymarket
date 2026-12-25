import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authAdapter } from "@/lib/adapters/auth.adapter";
import { useLocale } from "@/components/LocaleProvider";
import { useAuth } from "@/stores/auth";

export function useLoginScreen() {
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

  return { t, demoLabels, router, setAuth, email, setEmail, password, setPassword, error, setError, login };
}

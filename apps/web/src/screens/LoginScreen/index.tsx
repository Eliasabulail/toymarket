"use client";

import Link from "next/link";
import { Mascot } from "@/components/Mascot";
import { inputCls, labelCls } from "@/components/FormControls/FormControls.styles";
import { DEMO_EMAILS } from "./LoginScreen.constants";
import { styles } from "./LoginScreen.styles";
import { useLoginScreen } from "./useLoginScreen";

export function LoginScreen() {
  const { t, demoLabels, email, setEmail, password, setPassword, error, setError, login } = useLoginScreen();
  return (
    <div className={styles.root}>
      <div className={styles.containerCard}>
        <Mascot className={styles.mascot} />
        <h1 className={styles.headingCentered}>{t.auth.loginTitle}</h1>
        <p className={styles.paragraphCentered}>{t.auth.loginSubtitle}</p>
        <form
          className={styles.form}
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
          {error && <p className={styles.paragraphStrong}>{error}</p>}
          <button disabled={login.isPending} className={styles.buttonPill}>
            {login.isPending ? t.auth.loggingIn : t.common.login}
          </button>
        </form>
        <p className={styles.paragraphCentered2}>
          {t.auth.noAccount}{" "}
          <Link href="/signup" className={styles.linkStrong}>
            {t.common.createAccount}
          </Link>
        </p>
        <div className={styles.container}>
          <p className={styles.paragraphStrong2}>🧪 {t.auth.demoAccounts}</p>
          <div className={styles.containerGrid}>
            {DEMO_EMAILS.map((email, i) => (
              <button
                key={email}
                onClick={() => login.mutate({ email, password: "demo1234" })}
                className={styles.buttonPill2}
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

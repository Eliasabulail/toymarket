"use client";

import Link from "next/link";
import { Mascot } from "@/components/Mascot";
import { inputCls, labelCls } from "@/components/FormControls/FormControls.styles";
import { styles } from "./SignupInner.styles";
import { useSignupInner } from "./useSignupInner";

export function SignupInner() {
  const { t, form, setForm, error, setError, signup } = useSignupInner();
  return (
    <div className={styles.root}>
      <div className={styles.containerCard}>
        <Mascot className={styles.mascot} />
        <h1 className={styles.headingCentered}>{t.auth.signupTitle}</h1>
        <p className={styles.paragraphCentered}>{t.auth.signupSubtitle}</p>
        <div className={styles.containerGrid}>
          {[
            { value: "buyer" as const, label: `🧸 ${t.auth.buyerDesc}` },
            { value: "seller" as const, label: `🏪 ${t.auth.sellerDesc}` },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setForm({ ...form, accountType: option.value })}
              className={`${styles.buttonStrong}${
                form.accountType === option.value ? styles.button : styles.button2
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <form
          className={styles.form}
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
          {error && <p className={styles.paragraphStrong}>{error}</p>}
          <button disabled={signup.isPending} className={styles.buttonPill}>
            {signup.isPending
              ? t.auth.creatingAccount
              : form.accountType === "seller"
                ? t.auth.createSellerAccount
                : t.common.createAccount}
          </button>
        </form>
        <p className={styles.paragraphCentered2}>
          {t.auth.haveAccount}{" "}
          <Link href="/login" className={styles.linkStrong}>
            {t.common.login}
          </Link>
        </p>
      </div>
    </div>
  );
}

"use client";

import { styles } from "./LanguageToggle.styles";
import { useLanguageToggle } from "./useLanguageToggle";

/** EN | عربي pill toggle used in the header. */
export function LanguageToggle({ className = "" }: { className?: string }) {
  const { locale, setLocale, t, options } = useLanguageToggle();
  return (
    <div className={`${styles.rootRow}${className}`} role="group" aria-label={t.common.language}>
      {options.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLocale(l)}
          aria-pressed={locale === l}
          className={`${styles.buttonPill}${locale === l ? styles.buttonActive : styles.buttonIdle}`}
        >
          {l === "en" ? "EN" : "عربي"}
        </button>
      ))}
    </div>
  );
}

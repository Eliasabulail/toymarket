"use client";

import Link from "next/link";
import { Mascot } from "@/components/Mascot";
import { inputCls, labelCls } from "@/components/FormControls/FormControls.styles";
import { styles } from "./SellScreen.styles";
import { useSellScreen } from "./useSellScreen";

export function SellScreen() {
  const {
    locale,
    t,
    router,
    user,
    form,
    setForm,
    error,
    setError,
    created,
    myShop,
    create,
    fmt,
    shopName,
    statusLabel,
  } = useSellScreen();
  return (
    <div className={styles.root}>
      <section className={styles.sectionCentered}>
        <Mascot className={styles.mascot} />
        <h1 className={styles.headingStrong}>{t.sell.title}</h1>
        <p className={styles.paragraph}>{t.sell.subtitle}</p>
        <div className={styles.containerGrid}>
          {[
            { icon: "🤖", title: t.sell.whyAiTitle, body: t.sell.whyAiBody },
            { icon: "💰", title: t.sell.whyCommissionTitle, body: t.sell.whyCommissionBody },
            { icon: "💵", title: t.sell.whyCodTitle, body: t.sell.whyCodBody },
          ].map((f) => (
            <div key={f.title} className={styles.container}>
              <div className={styles.container2}>{f.icon}</div>
              <p className={styles.paragraphStrong}>{f.title}</p>
              <p className={styles.paragraph2}>{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.sectionCard}>
        {!user ? (
          <div className={styles.containerCentered}>
            <h2 className={styles.headingStrong2}>{t.sell.createSellerFirst}</h2>
            <p className={styles.paragraph2}>{t.sell.oneAccount}</p>
            <Link href="/signup?type=seller" className={styles.linkPill}>
              {t.auth.createSellerAccount}
            </Link>
            <p className={styles.paragraph3}>
              {t.sell.alreadyRegistered}{" "}
              <Link href="/login" className={styles.linkStrong}>
                {t.common.login}
              </Link>
            </p>
          </div>
        ) : created ? (
          <div className={styles.containerCentered}>
            <div className={styles.container3}>🎉</div>
            <h2 className={styles.headingStrong3}>{t.sell.createdTitle}</h2>
            <p className={styles.paragraph2}>{t.sell.createdBody}</p>
            <button onClick={() => router.push("/seller")} className={styles.buttonPill}>
              {t.sell.goSellerCenter}
            </button>
          </div>
        ) : myShop.data ? (
          <div className={styles.containerCentered}>
            <h2 className={styles.headingStrong2}>
              {fmt(t.sell.alreadyHaveShop, { name: shopName(myShop.data, locale) })}
            </h2>
            <p className={styles.paragraph2}>
              {fmt(t.sell.statusLine, { status: statusLabel(t, myShop.data.status) })}
            </p>
            <Link href="/seller" className={styles.linkPill}>
              {t.sell.goSellerCenter}
            </Link>
          </div>
        ) : (
          <form
            className={styles.form}
            onSubmit={(e) => {
              e.preventDefault();
              setError(null);
              create.mutate();
            }}
          >
            <h2 className={styles.headingStrong2}>{t.sell.createTitle}</h2>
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
              <div className={styles.containerRow}>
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
                className={styles.input}
                value={form.brandColor}
                onChange={(e) => setForm({ ...form, brandColor: e.target.value })}
              />
            </div>
            {error && <p className={styles.paragraphStrong2}>{error}</p>}
            <button disabled={create.isPending} className={styles.buttonPill2}>
              {create.isPending ? t.sell.creating : t.sell.createButton}
            </button>
            <p className={styles.paragraph4}>{t.sell.pendingNote}</p>
          </form>
        )}
      </section>
    </div>
  );
}

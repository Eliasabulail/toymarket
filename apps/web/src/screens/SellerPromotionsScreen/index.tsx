"use client";

import { EmptyState } from "@/components/EmptyState";
import { inputCls, labelCls } from "@/components/FormControls/FormControls.styles";
import { styles } from "./SellerPromotionsScreen.styles";
import { useSellerPromotionsScreen } from "./useSellerPromotionsScreen";

export function SellerPromotionsScreen() {
  const { t, form, setForm, notice, setNotice, coupons, create, remove } = useSellerPromotionsScreen();
  return (
    <div className={styles.rootGrid}>
      <section className={styles.sectionCard}>
        <h2 className={styles.headingStrong}>🎟️ {t.seller.createCouponTitle}</h2>
        <p className={styles.paragraph}>{t.seller.couponNote}</p>
        <form
          className={styles.form}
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
          {notice && <p className={styles.paragraphStrong}>{notice}</p>}
          <button disabled={create.isPending} className={styles.buttonPill}>
            {t.seller.createCoupon}
          </button>
        </form>
        <div className={styles.containerStrong}>⚡ {t.seller.flashTip}</div>
      </section>

      <section>
        <h2 className={styles.headingStrong2}>{t.seller.yourCoupons}</h2>
        {coupons.data?.length === 0 && (
          <EmptyState emoji="🎟️" title={t.seller.noCoupons}>
            <p>{t.seller.noCouponsBody}</p>
          </EmptyState>
        )}
        <div className={styles.container}>
          {(coupons.data ?? []).map((c) => (
            <article key={c.id} className={styles.cardCard}>
              <div className={styles.containerRow}>🎟️</div>
              <div className={styles.containerRow2}>
                <p className={styles.paragraphStrong2}>
                  {c.code} <span className={styles.text}>−{c.percentOff}%</span>
                </p>
                <p className={styles.paragraph2}>{c.description || t.seller.shopCoupon}</p>
              </div>
              <button onClick={() => remove.mutate(c.id)} className={styles.buttonPill2}>
                {t.common.delete}
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

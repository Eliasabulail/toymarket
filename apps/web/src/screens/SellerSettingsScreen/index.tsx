"use client";

import { inputCls, labelCls } from "@/components/FormControls/FormControls.styles";
import { styles } from "./SellerSettingsScreen.styles";
import { useSellerSettingsScreen } from "./useSellerSettingsScreen";

export function SellerSettingsScreen() {
  const { t, shop, form, setForm, notice, setNotice, save } = useSellerSettingsScreen();
  if (shop.isLoading) return <p className={styles.paragraphCentered}>{t.common.loading}</p>;
  if (!shop.data) return <p className={styles.paragraphCentered}>{t.seller.noShopFound}</p>;
  return (
    <form
      className={styles.formCard}
      onSubmit={(e) => {
        e.preventDefault();
        setNotice(null);
        save.mutate();
      }}
    >
      <h2 className={styles.headingStrong}>{t.seller.settingsTitle}</h2>
      <div>
        <label className={labelCls}>{t.sell.shopName}</label>
        <input
          required
          className={inputCls}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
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
          maxLength={160}
          value={form.tagline}
          onChange={(e) => setForm({ ...form, tagline: e.target.value })}
        />
      </div>
      <div>
        <label className={labelCls}>{t.sell.taglineAr}</label>
        <input
          className={inputCls}
          maxLength={160}
          value={form.taglineAr}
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
      {notice && <p className={styles.paragraphStrong}>{notice}</p>}
      <button disabled={save.isPending} className={styles.buttonPill}>
        {save.isPending ? t.common.saving : t.seller.saveSettings}
      </button>
    </form>
  );
}

"use client";

import { type Product } from "@toymarket/shared";
import { inputCls, labelCls } from "@/components/FormControls/FormControls.styles";
import { GRADIENTS } from "./ProductForm.constants";
import { styles } from "./ProductForm.styles";
import { useProductForm } from "./useProductForm";

export function ProductForm({ existing }: { existing?: Product }) {
  const {
    locale,
    t,
    categories,
    keywords,
    setKeywords,
    aiNote,
    error,
    setError,
    form,
    setForm,
    assist,
    save,
    categoryName,
  } = useProductForm({ existing });
  return (
    <form
      className={styles.root}
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        save.mutate();
      }}
    >
      {/* AI listing assistant */}
      <section className={styles.sectionCard}>
        <h2 className={styles.headingStrong}>🤖 {t.seller.aiAssist}</h2>
        <p className={styles.paragraph}>{t.seller.aiAssistNote}</p>
        <div className={styles.containerRow}>
          <input
            className={styles.inputPill}
            placeholder={t.seller.aiKeywords}
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
          />
          <button
            type="button"
            disabled={assist.isPending || keywords.trim().length < 3}
            onClick={() => assist.mutate()}
            className={styles.buttonPill}
          >
            {assist.isPending ? t.seller.aiGenerating : `✨ ${t.seller.aiGenerate}`}
          </button>
        </div>
        {aiNote && <p className={styles.paragraphStrong}>{aiNote}</p>}
      </section>

      <section className={styles.sectionCard2}>
        <div>
          <label className={labelCls}>{t.seller.productTitle} *</label>
          <input
            required
            className={inputCls}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>{t.seller.productTitleAr}</label>
          <input
            className={inputCls}
            value={form.titleAr}
            onChange={(e) => setForm({ ...form, titleAr: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>{t.seller.productDescription} *</label>
          <textarea
            required
            rows={4}
            className={inputCls}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>{t.seller.productDescriptionAr}</label>
          <textarea
            rows={3}
            className={inputCls}
            value={form.descriptionAr}
            onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })}
          />
        </div>
        <div className={styles.containerGrid}>
          <div>
            <label className={labelCls}>{t.common.category}</label>
            <select
              className={inputCls}
              value={form.categorySlug}
              onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
            >
              {(categories.data ?? []).map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.emoji} {categoryName(c, locale)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>{t.seller.priceUsd} *</label>
            <input
              required
              type="number"
              step="0.01"
              min="0.01"
              className={inputCls}
              value={form.priceUsd}
              onChange={(e) => setForm({ ...form, priceUsd: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>{t.seller.compareAtUsd}</label>
            <input
              type="number"
              step="0.01"
              min="0"
              className={inputCls}
              value={form.compareAtUsd}
              onChange={(e) => setForm({ ...form, compareAtUsd: e.target.value })}
              placeholder={t.common.optional}
            />
          </div>
          <div>
            <label className={labelCls}>{t.seller.stock}</label>
            <input
              type="number"
              min="0"
              className={inputCls}
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className={labelCls}>{t.seller.emojiLabel}</label>
            <input
              className={inputCls}
              maxLength={8}
              value={form.emoji}
              onChange={(e) => setForm({ ...form, emoji: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>{t.seller.cardColor}</label>
            <div className={styles.containerRow2}>
              {GRADIENTS.map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-label={g}
                  onClick={() => setForm({ ...form, gradient: g })}
                  className={`${styles.button}${g}${styles.button2}${form.gradient === g ? styles.button3 : ""}`}
                />
              ))}
            </div>
          </div>
        </div>
        <div className={styles.containerGrid}>
          <div>
            <label className={labelCls}>{t.seller.ageMin}</label>
            <input
              type="number"
              min="0"
              max="18"
              className={inputCls}
              value={form.ageMin}
              onChange={(e) => setForm({ ...form, ageMin: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className={labelCls}>{t.seller.ageMax}</label>
            <input
              type="number"
              min="0"
              max="18"
              className={inputCls}
              value={form.ageMax}
              onChange={(e) => setForm({ ...form, ageMax: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className={labelCls}>{t.seller.safetyBadge}</label>
            <input
              className={inputCls}
              value={form.safetyBadge}
              placeholder="EN71"
              onChange={(e) => setForm({ ...form, safetyBadge: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>{t.seller.imageUrl}</label>
          <input
            type="url"
            className={inputCls}
            value={form.imageUrl}
            placeholder="https://…"
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>{t.seller.tagsHelp}</label>
          <input
            className={inputCls}
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            placeholder={t.seller.tagsPlaceholder}
          />
        </div>
      </section>

      <section className={styles.sectionCard2}>
        <h2 className={styles.headingStrong2}>Delivery & payment type</h2>
        <div className={styles.containerGrid2}>
          <button
            type="button"
            onClick={() => setForm({ ...form, isDigital: false })}
            className={`${styles.button4}${!form.isDigital ? styles.button5 : styles.button6}`}
          >
            <p className={styles.paragraphStrong2}>📦 {t.product.physicalProduct}</p>
            <p className={styles.paragraph2}>{t.seller.physicalDesc}</p>
          </button>
          <button
            type="button"
            onClick={() => setForm({ ...form, isDigital: true })}
            className={`${styles.button4}${form.isDigital ? styles.button5 : styles.button6}`}
          >
            <p className={styles.paragraphStrong2}>⚡ {t.product.digitalDownload}</p>
            <p className={styles.paragraph2}>{t.seller.digitalDesc}</p>
          </button>
        </div>
        {!form.isDigital && (
          <div className={styles.containerGrid}>
            <div>
              <label className={labelCls}>{t.seller.deliveryDays}</label>
              <input
                type="number"
                min="1"
                max="90"
                className={inputCls}
                value={form.deliveryDays}
                onChange={(e) => setForm({ ...form, deliveryDays: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>{t.seller.shippingUsd}</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className={inputCls}
                value={form.shippingUsd}
                disabled={form.freeShipping}
                onChange={(e) => setForm({ ...form, shippingUsd: e.target.value })}
              />
            </div>
            <label className={styles.labelRow}>
              <input
                type="checkbox"
                checked={form.freeShipping}
                onChange={(e) => setForm({ ...form, freeShipping: e.target.checked })}
              />
              {t.seller.freeShipping}
            </label>
          </div>
        )}
        <label className={styles.labelRow2}>
          <input
            type="checkbox"
            checked={form.personalize}
            onChange={(e) => setForm({ ...form, personalize: e.target.checked })}
          />
          {t.seller.personalizable}
        </label>
      </section>

      {error && <p className={styles.paragraphStrong3}>{error}</p>}
      <button disabled={save.isPending} className={styles.buttonPill2}>
        {save.isPending ? t.common.saving : existing ? t.seller.saveChanges : t.seller.publishProduct}
      </button>
    </form>
  );
}

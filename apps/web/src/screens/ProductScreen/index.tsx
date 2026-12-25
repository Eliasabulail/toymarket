"use client";

import Link from "next/link";
import { ProductGrid } from "@/components/ProductGrid";
import { ProductImage } from "@/components/ProductImage";
import { Stars } from "@/components/Stars";
import { inputCls, labelCls } from "@/components/FormControls/FormControls.styles";
import { styles } from "./ProductScreen.styles";
import { useProductScreen } from "./useProductScreen";

export function ProductScreen({ params }: { params: Promise<{ slug: string }> }) {
  const {
    locale,
    t,
    user,
    add,
    quantity,
    setQuantity,
    personalization,
    setPersonalization,
    notice,
    galleryIndex,
    setGalleryIndex,
    reviewForm,
    setReviewForm,
    detail,
    review,
    product,
    shop,
    reviews,
    related,
    discount,
    title,
    buyNow,
    toggleWishlist,
    formatMoney,
    ageLabel,
    fmt,
    productDescription,
    shopName,
    shopTagline,
  } = useProductScreen({ params });
  if (detail.isLoading) {
    return (
      <div className={styles.root} aria-busy="true" aria-label={t.product.loading}>
        <div className={styles.containerGrid}>
          <div className={styles.container} />
          <div className={styles.container2}>
            <div className={styles.container3} />
            <div className={styles.container4} />
            <div className={styles.container5} />
            <div className={styles.container6} />
            <div className={styles.container7} />
          </div>
        </div>
      </div>
    );
  }
  if (detail.isError || !detail.data) {
    return (
      <div className={styles.containerCentered}>
        <p className={styles.paragraphStrong}>{t.product.notFound}</p>
        <p className={styles.paragraph}>{t.product.notFoundBody}</p>
        <Link href="/" className={styles.linkStrong}>
          ← {t.product.backToMarket}
        </Link>
      </div>
    );
  }
  return (
    <div className={styles.container8}>
      <nav className={styles.nav}>
        <Link href="/" className={styles.link}>
          {t.common.home}
        </Link>{" "}
        /{" "}
        <Link href={`/category/${product.categorySlug}`} className={styles.link2}>
          {product.categorySlug.replaceAll("-", " ")}
        </Link>{" "}
        / <span className={styles.text}>{title}</span>
      </nav>

      <div className={styles.containerGrid2}>
        {/* Gallery */}
        <div>
          <div className={styles.container9}>
            <ProductImage
              imageUrl={product.images[galleryIndex] ?? product.imageUrl}
              gradient={product.gradient}
              emoji={product.emoji}
              alt={title}
              className={styles.productImageCard}
              emojiClassName={styles.productImage}
            />
            {discount && <span className={styles.textPill}>−{discount}%</span>}
            <span className={styles.textPill2}>{ageLabel(t, product)}</span>
            <button
              onClick={toggleWishlist}
              aria-label={t.common.addToWishlist}
              className={styles.buttonCard}
            >
              🤍
            </button>
          </div>
          {product.images.length > 1 && (
            <div className={styles.containerGrid3}>
              {product.images.slice(0, 8).map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setGalleryIndex(i)}
                  aria-label={fmt(t.product.viewPhoto, { n: i + 1 })}
                  className={`${styles.buttonScroll}${i === galleryIndex ? styles.button : styles.button2}`}
                >
                  <img src={src} alt="" loading="lazy" className={styles.image} />
                </button>
              ))}
            </div>
          )}
          {!product.imageUrl && <p className={styles.paragraph2}>{t.product.noPhotos}</p>}
        </div>

        {/* Buy box */}
        <div>
          <h1 className={styles.headingStrong}>{title}</h1>
          <div className={styles.containerRow}>
            <Stars rating={product.rating} locale={locale} />
            <span>· {fmt(t.common.reviews, { count: product.reviewsCount.toLocaleString() })}</span>
            <span>· {fmt(t.common.sold, { count: product.soldCount.toLocaleString() })}</span>
            <span>
              · {product.stock > 0 ? fmt(t.common.inStock, { count: product.stock }) : t.common.outOfStock}
            </span>
          </div>

          <div className={styles.containerRow2}>
            <span className={styles.textStrong}>{formatMoney(product.priceCents)}</span>
            {product.compareAtCents && (
              <>
                <span className={styles.textStrong2}>{formatMoney(product.compareAtCents)}</span>
                <span className={styles.textPill3}>
                  {fmt(t.common.youSave, {
                    amount: formatMoney(product.compareAtCents - product.priceCents),
                  })}
                </span>
              </>
            )}
          </div>

          <div className={styles.containerRow3}>
            <span className={styles.textPill4}>
              🛡️{" "}
              {product.safetyBadge
                ? fmt(t.product.safetyTested, { badge: product.safetyBadge })
                : t.product.safeMaterials}
            </span>
            {!product.isDigital && product.freeShipping && (
              <span className={styles.textPill5}>🚚 {t.product.freeDelivery}</span>
            )}
            {!product.isDigital && <span className={styles.textPill6}>💵 {t.common.cod}</span>}
            {product.isDigital && <span className={styles.textPill4}>⚡ {t.common.instantDownload}</span>}
          </div>

          <ul className={styles.list}>
            <li>
              {product.isDigital
                ? `⚡ ${t.product.instantAfterPayment}`
                : `📦 ${fmt(t.common.deliveryIn, { days: product.deliveryDays })}`}
            </li>
            {!product.isDigital && (
              <li>
                {product.freeShipping
                  ? `🚚 ${t.common.freeShipping}`
                  : `🚚 ${fmt(t.product.shippingCost, { amount: formatMoney(product.shippingCents) })}`}{" "}
                · 💵 {t.common.codAvailable}
              </li>
            )}
            <li>🛡️ {t.product.buyerProtection}</li>
          </ul>

          {product.personalizationFields.length > 0 && (
            <div className={styles.containerCard}>
              <p className={styles.paragraphStrong2}>✏️ {t.product.personalize}</p>
              {product.personalizationFields.map((field) => (
                <div key={field.key}>
                  <label className={labelCls}>
                    {field.label}
                    {field.required ? " *" : ""}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      className={inputCls}
                      rows={2}
                      maxLength={field.maxLength}
                      placeholder={field.placeholder}
                      value={personalization[field.key] ?? ""}
                      onChange={(e) =>
                        setPersonalization({ ...personalization, [field.key]: e.target.value })
                      }
                    />
                  ) : field.type === "color" ? (
                    <input
                      type="color"
                      className={styles.input}
                      value={personalization[field.key] ?? "#e88ca0"}
                      onChange={(e) =>
                        setPersonalization({ ...personalization, [field.key]: e.target.value })
                      }
                    />
                  ) : field.type === "select" ? (
                    <select
                      className={inputCls}
                      value={personalization[field.key] ?? ""}
                      onChange={(e) =>
                        setPersonalization({ ...personalization, [field.key]: e.target.value })
                      }
                    >
                      <option value="">{t.common.choose}</option>
                      {(field.options ?? []).map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      className={inputCls}
                      maxLength={field.maxLength}
                      placeholder={field.placeholder}
                      value={personalization[field.key] ?? ""}
                      onChange={(e) =>
                        setPersonalization({ ...personalization, [field.key]: e.target.value })
                      }
                    />
                  )}
                </div>
              ))}
              <p className={styles.paragraph3}>{t.product.personalizeNote}</p>
            </div>
          )}

          <div className={styles.containerRow4}>
            <span className={styles.textRow}>
              <span className={styles.textStrong3}>{t.common.quantity}</span>
              <button
                aria-label={t.common.decreaseQty}
                className={styles.buttonRow}
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                −
              </button>
              <span className={styles.textCentered}>{quantity}</span>
              <button
                aria-label={t.common.increaseQty}
                className={styles.buttonRow}
                onClick={() => setQuantity(quantity + 1)}
              >
                +
              </button>
            </span>
            <button onClick={() => add(product, personalization, quantity)} className={styles.buttonPill}>
              {t.common.addToCart}
            </button>
            <button onClick={buyNow} className={styles.buttonPill2}>
              {product.isDigital ? t.common.buyNow : t.common.buyNowCod}
            </button>
          </div>
          {notice && <p className={styles.paragraphStrong3}>{notice}</p>}

          {/* Seller card */}
          <div className={styles.containerCard2}>
            <div className={styles.containerRow5} style={{ backgroundColor: shop.brandColor }}>
              {shopName(shop, locale).charAt(0)}
            </div>
            <div className={styles.containerRow6}>
              <p className={styles.paragraphStrong2}>{shopName(shop, locale)}</p>
              <Stars rating={shop.rating} count={shop.reviewsCount} locale={locale} />
              <p className={styles.paragraph4}>
                {fmt(t.product.sellerSales, { count: shop.salesCount.toLocaleString() })} ·{" "}
                {shopTagline(shop, locale)}
              </p>
            </div>
            <Link href={`/shop/${shop.slug}`} className={styles.linkPill}>
              {t.common.visitShop}
            </Link>
          </div>
        </div>
      </div>

      {/* Description + attributes */}
      <section className={styles.sectionGrid}>
        <div className={styles.containerCard3}>
          <h2 className={styles.headingStrong2}>{t.product.description}</h2>
          <p className={styles.paragraph5}>{productDescription(product, locale)}</p>
          <div className={styles.containerRow7}>
            {product.tags.map((tag) => (
              <Link key={tag} href={`/search?q=${encodeURIComponent(tag)}`} className={styles.linkPill2}>
                #{tag}
              </Link>
            ))}
          </div>
        </div>
        <div className={styles.containerCard4}>
          <h2 className={styles.headingStrong2}>{t.product.specifications}</h2>
          <dl className={styles.element}>
            <div className={styles.containerRow8}>
              <dt className={styles.element2}>{t.product.ageRange}</dt>
              <dd className={styles.paragraphStrong2}>{ageLabel(t, product)}</dd>
            </div>
            {product.safetyBadge && (
              <div className={styles.containerRow8}>
                <dt className={styles.element2}>{t.product.safety}</dt>
                <dd className={styles.paragraphStrong2}>{product.safetyBadge}</dd>
              </div>
            )}
            {Object.entries(product.attributes).map(([k, v]) => (
              <div key={k} className={styles.containerRow8}>
                <dt className={styles.element2}>{k}</dt>
                <dd className={styles.paragraphStrong2}>{v}</dd>
              </div>
            ))}
            <div className={styles.containerRow8}>
              <dt className={styles.element2}>{t.product.type}</dt>
              <dd className={styles.paragraphStrong2}>
                {product.isDigital ? t.product.digitalDownload : t.product.physicalProduct}
              </dd>
            </div>
            <div className={styles.containerRow8}>
              <dt className={styles.element2}>{t.product.payment}</dt>
              <dd className={styles.paragraphStrong2}>
                {product.isDigital ? t.product.paymentDigital : t.product.paymentPhysical}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Reviews + Q&A */}
      <section className={styles.sectionGrid2}>
        <div className={styles.containerCard3}>
          <h2 className={styles.headingStrong3}>{t.product.reviewsTitle}</h2>
          {reviews.length === 0 && <p className={styles.paragraph6}>{t.product.noReviews}</p>}
          <ul className={styles.list2}>
            {reviews.map((r) => (
              <li key={r.id} className={styles.item}>
                <div className={styles.containerRow9}>
                  <span className={styles.paragraphStrong2}>{r.authorName}</span>
                  <Stars rating={r.rating} locale={locale} />
                  {r.verified && <span className={styles.textPill7}>{t.common.verifiedPurchase}</span>}
                </div>
                <p className={styles.paragraphStrong4}>{r.title}</p>
                <p className={styles.paragraph7}>{r.body}</p>
              </li>
            ))}
          </ul>
          {user ? (
            <form
              className={styles.form}
              onSubmit={(e) => {
                e.preventDefault();
                review.mutate();
              }}
            >
              <p className={styles.paragraphStrong2}>{t.product.writeReview}</p>
              <div className={styles.containerRow10}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setReviewForm({ ...reviewForm, rating: n })}
                    className={`${styles.buttonRow2}${
                      n <= reviewForm.rating ? styles.button3 : styles.button4
                    }`}
                    aria-label={fmt(t.product.stars, { n })}
                  >
                    ★
                  </button>
                ))}
              </div>
              <input
                className={inputCls}
                placeholder={t.product.reviewTitle}
                required
                value={reviewForm.title}
                onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
              />
              <textarea
                className={inputCls}
                rows={3}
                placeholder={t.product.reviewBody}
                required
                value={reviewForm.body}
                onChange={(e) => setReviewForm({ ...reviewForm, body: e.target.value })}
              />
              <button disabled={review.isPending} className={styles.buttonPill3}>
                {t.product.postReview}
              </button>
            </form>
          ) : (
            <p className={styles.paragraph8}>
              <Link href="/login" className={styles.linkStrong2}>
                {t.common.login}
              </Link>{" "}
              {t.product.loginToReview}
            </p>
          )}
        </div>
        <div className={styles.containerCard4}>
          <h2 className={styles.headingStrong2}>{t.product.qaTitle}</h2>
          <p className={styles.paragraph7}>
            <span className={styles.paragraphStrong2}>Q:</span> {t.product.qaQ}
          </p>
          <p className={styles.paragraph9}>
            <span className={styles.paragraphStrong2}>A:</span>{" "}
            {product.isDigital ? t.product.qaADigital : t.product.qaAPhysical}
          </p>
          <p className={styles.paragraph10}>{t.product.qaNote}</p>
        </div>
      </section>

      {related.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.headingStrong4}>{t.product.related}</h2>
          <ProductGrid products={related} />
        </section>
      )}

      {/* Sticky buy bar (mobile): floats above the bottom tab bar. */}
      <div
        className={styles.containerOverlay}
        style={{ bottom: "calc(var(--bottom-nav-h) + env(safe-area-inset-bottom) + 1.75rem)" }}
      >
        <div className={styles.containerRow11}>
          <button onClick={toggleWishlist} className={styles.buttonRow3} aria-label={t.common.addToWishlist}>
            🤍
          </button>
          <button onClick={() => add(product, personalization, quantity)} className={styles.buttonPill4}>
            {t.common.addToCart}
          </button>
          <button onClick={buyNow} className={styles.buttonPill5}>
            {product.isDigital
              ? `${t.common.buyNow} · ${formatMoney(product.priceCents * quantity)}`
              : t.common.buyNowCod}
          </button>
        </div>
      </div>
    </div>
  );
}

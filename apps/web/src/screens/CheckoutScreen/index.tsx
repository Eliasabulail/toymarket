"use client";

import Link from "next/link";
import { type PaymentMethod } from "@toymarket/shared";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { inputCls, labelCls } from "@/components/FormControls/FormControls.styles";
import { METHOD_ICONS } from "./CheckoutScreen.constants";
import { styles } from "./CheckoutScreen.styles";
import { useCheckoutScreen } from "./useCheckoutScreen";

export function CheckoutScreen() {
  const {
    locale,
    t,
    methodMeta,
    items,
    groups,
    totalCents,
    hasDigital,
    hasPhysical,
    user,
    email,
    setEmail,
    couponCode,
    setCouponCode,
    setMethod,
    cod,
    setCod,
    order,
    message,
    setMessage,
    methodsInfo,
    validMethods,
    selected,
    codFee,
    placeOrder,
    demoPay,
    formatMoney,
    fmt,
    productTitle,
  } = useCheckoutScreen();
  if (order) {
    return (
      <div className={styles.root}>
        <div className={styles.containerCard}>
          <h1 className={styles.headingStrong}>✅ {fmt(t.checkout.orderNumber, { id: order.id })}</h1>
          <p className={styles.paragraph}>
            {METHOD_ICONS[order.paymentMethod]} {methodMeta[order.paymentMethod].title} · {t.common.total}{" "}
            {formatMoney(order.totalCents)}
            {order.codFeeCents > 0
              ? ` (${fmt(t.checkout.inclCodFee, { amount: formatMoney(order.codFeeCents) })})`
              : ""}
          </p>
          {message && <p className={styles.paragraphStrong}>{message}</p>}
          <div className={styles.container}>
            {order.subOrders.map((sub) => (
              <section key={sub.id} className={styles.section}>
                <div className={styles.containerRow}>
                  <p className={styles.paragraphStrong2}>🏪 {sub.shopName}</p>
                  <StatusBadge status={sub.status} locale={locale} />
                </div>
                <ul className={styles.list}>
                  {sub.items.map((i, idx) => (
                    <li key={idx} className={styles.itemRow}>
                      <span>
                        {i.emoji} {productTitle(i, locale)} × {i.quantity}
                      </span>
                      <span className={styles.text}>{formatMoney(i.priceCents * i.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <p className={styles.paragraph2}>
                  {sub.isDigital
                    ? t.checkout.digitalDelivery
                    : fmt(t.checkout.shippingLine, {
                        amount: sub.shippingCents === 0 ? t.common.free : formatMoney(sub.shippingCents),
                      })}
                  {sub.discountCents > 0
                    ? ` · ${fmt(t.checkout.discountLine, { amount: formatMoney(sub.discountCents) })}`
                    : ""}
                </p>
              </section>
            ))}
          </div>
          {order.paymentMethod !== "cod" && order.status === "pending_payment" && (
            <button
              onClick={() => demoPay.mutate()}
              disabled={demoPay.isPending}
              className={styles.buttonPill}
            >
              🧪 {t.checkout.demoSimulate}
            </button>
          )}
          <div className={styles.containerRow2}>
            <Link href="/account/orders" className={styles.linkPill}>
              {t.checkout.trackOrders}
            </Link>
            <Link href="/" className={styles.linkPill2}>
              {t.checkout.continueShopping}
            </Link>
          </div>
        </div>
      </div>
    );
  }
  if (items.length === 0) {
    return (
      <div className={styles.container2}>
        <EmptyState emoji="🧺" title={t.checkout.emptyTitle}>
          <p>{t.checkout.emptyBody}</p>
          <Link href="/" className={styles.linkPill3}>
            {t.checkout.browseMarket}
          </Link>
        </EmptyState>
      </div>
    );
  }
  return (
    <div className={styles.container3}>
      <h1 className={styles.headingStrong2}>{t.checkout.title}</h1>
      <div className={styles.containerGrid}>
        <form
          id="checkout-form"
          className={styles.form}
          onSubmit={(e) => {
            e.preventDefault();
            setMessage(null);
            placeOrder.mutate();
          }}
        >
          <section className={styles.sectionCard}>
            <h2 className={styles.headingStrong3}>{t.checkout.contact}</h2>
            <label className={labelCls}>{t.checkout.emailLabel}</label>
            <input
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              enterKeyHint="next"
              className={inputCls}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            {!user && (
              <p className={styles.paragraph3}>
                {t.checkout.guestNote}{" "}
                <Link href="/login" className={styles.linkStrong}>
                  {t.common.login}
                </Link>{" "}
                {t.checkout.guestLoginNote}
              </p>
            )}
          </section>

          <section className={styles.sectionCard}>
            <h2 className={styles.headingStrong4}>{t.checkout.paymentMethod}</h2>
            <p className={styles.paragraph4}>
              {hasDigital() && hasPhysical()
                ? t.checkout.mixedCartNote
                : hasDigital()
                  ? t.checkout.digitalNote
                  : t.checkout.physicalNote}
            </p>
            <div className={styles.container4}>
              {(Object.keys(methodMeta) as PaymentMethod[]).map((m) => {
                const valid = validMethods.includes(m);
                const info = methodsInfo.data?.[m];
                const configured =
                  m === "cod" ? true : (info as { configured?: boolean } | undefined)?.configured;
                return (
                  <label
                    key={m}
                    className={`${styles.labelRow}${
                      !valid ? styles.label : selected === m ? styles.label2 : styles.label3
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      className={styles.input}
                      disabled={!valid}
                      checked={selected === m}
                      onChange={() => setMethod(m)}
                    />
                    <span className={styles.textRow}>
                      <span className={styles.textRow2}>
                        <span className={styles.text2} aria-hidden>
                          {METHOD_ICONS[m]}
                        </span>{" "}
                        {methodMeta[m].title}
                        {m === "cod" && methodsInfo.data && (
                          <span className={styles.textPill}>
                            {fmt(t.checkout.feeBadge, { amount: formatMoney(methodsInfo.data.cod.feeCents) })}
                          </span>
                        )}
                        {valid && !configured && (
                          <span className={styles.textPill2}>{t.checkout.notConfiguredDemo}</span>
                        )}
                        {!valid && <span className={styles.textPill3}>{t.checkout.notValidCart}</span>}
                      </span>
                      <span className={styles.text3}>{methodMeta[m].blurb}</span>
                    </span>
                  </label>
                );
              })}
            </div>

            {selected === "cod" && (
              <div className={styles.containerGrid2}>
                <p className={styles.paragraphStrong3}>💵 {t.checkout.codDetailsTitle}</p>
                <div>
                  <label className={labelCls}>{t.checkout.fullName} *</label>
                  <input
                    required
                    autoComplete="name"
                    enterKeyHint="next"
                    className={inputCls}
                    value={cod.name}
                    onChange={(e) => setCod({ ...cod, name: e.target.value })}
                    placeholder={t.checkout.namePlaceholder}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.checkout.phone} *</label>
                  <input
                    required
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    enterKeyHint="next"
                    className={inputCls}
                    value={cod.phone}
                    onChange={(e) => setCod({ ...cod, phone: e.target.value })}
                    placeholder="+970 59…"
                  />
                </div>
                <div className={styles.container5}>
                  <label className={labelCls}>{t.checkout.address} *</label>
                  <input
                    required
                    autoComplete="street-address"
                    enterKeyHint="next"
                    className={inputCls}
                    value={cod.address}
                    onChange={(e) => setCod({ ...cod, address: e.target.value })}
                    placeholder={t.checkout.addressPlaceholder}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.checkout.city} *</label>
                  <input
                    required
                    autoComplete="address-level2"
                    enterKeyHint="done"
                    className={inputCls}
                    value={cod.city}
                    onChange={(e) => setCod({ ...cod, city: e.target.value })}
                    placeholder={t.checkout.city}
                  />
                </div>
                <p className={styles.paragraph5}>{t.checkout.codSellerNote}</p>
              </div>
            )}
          </section>

          <section className={styles.sectionCard}>
            <h2 className={styles.headingStrong3}>{t.checkout.couponTitle}</h2>
            <input
              className={inputCls}
              autoCapitalize="characters"
              autoCorrect="off"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder={t.checkout.couponPlaceholder}
            />
          </section>

          {message && <p className={styles.paragraphStrong4}>{message}</p>}
          <button disabled={placeOrder.isPending} className={styles.buttonPill2}>
            {placeOrder.isPending
              ? t.checkout.placing
              : selected === "cod"
                ? fmt(t.checkout.placeCodOrder, { amount: formatMoney(totalCents() + codFee) })
                : fmt(t.checkout.placeOrderAmount, { amount: formatMoney(totalCents()) })}
          </button>
        </form>

        <aside className={styles.asideCard}>
          <h2 className={styles.headingStrong5}>{t.checkout.summaryBySeller}</h2>
          <div className={styles.container6}>
            {groups().map((g) => (
              <div key={g.shopId}>
                <p className={styles.paragraphStrong5}>🏪 {g.shopName}</p>
                <ul className={styles.list2}>
                  {g.items.map((i) => (
                    <li key={i.id} className={styles.itemRow2}>
                      <span className={styles.text4}>
                        {i.emoji} {productTitle(i, locale)} × {i.quantity}
                      </span>
                      <span>{formatMoney(i.priceCents * i.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <p className={styles.paragraphRow}>
                  <span>{t.common.subtotal}</span>
                  <span>{formatMoney(g.subtotalCents)}</span>
                </p>
              </div>
            ))}
          </div>
          <dl className={styles.element}>
            <div className={styles.itemRow}>
              <dt className={styles.element2}>{t.checkout.itemsSubtotal}</dt>
              <dd>{formatMoney(totalCents())}</dd>
            </div>
            {codFee > 0 && (
              <div className={styles.itemRow}>
                <dt className={styles.element2}>{t.checkout.codFeeLabel}</dt>
                <dd>{formatMoney(codFee)}</dd>
              </div>
            )}
            <div className={styles.containerRow3}>
              <dt>{t.common.total}</dt>
              <dd>{formatMoney(totalCents() + codFee)}</dd>
            </div>
          </dl>
          <p className={styles.paragraph6}>{t.checkout.summaryNote}</p>
        </aside>
      </div>

      {/* Sticky pay bar (mobile). Bottom tab bar is hidden on /checkout,
            so this sits at the very bottom with safe-area padding. */}
      <div className={styles.containerOverlay} style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
        <div className={styles.containerRow4}>
          <div className={styles.container7}>
            <p className={styles.paragraph7}>
              {selected === "cod" ? t.checkout.payOnDelivery : t.common.total}
            </p>
            <p className={styles.paragraphStrong6}>{formatMoney(totalCents() + codFee)}</p>
          </div>
          <button
            type="submit"
            form="checkout-form"
            disabled={placeOrder.isPending}
            className={styles.buttonRow}
          >
            {placeOrder.isPending
              ? t.checkout.placing
              : selected === "cod"
                ? t.checkout.placeCodOrderShort
                : fmt(t.checkout.placeOrderMethod, { method: methodMeta[selected].title })}
          </button>
        </div>
        {message && <p className={styles.paragraph8}>{message}</p>}
      </div>
    </div>
  );
}

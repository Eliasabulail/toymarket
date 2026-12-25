"use client";

import Link from "next/link";
import { ProductImage } from "@/components/ProductImage";
import { RequireLogin } from "@/components/RequireLogin";
import { StatusBadge } from "@/components/StatusBadge";
import { inputCls, labelCls } from "@/components/FormControls/FormControls.styles";
import { TABS } from "./PlatformScreen.constants";
import { styles } from "./PlatformScreen.styles";
import { usePlatformScreen } from "./usePlatformScreen";

export function PlatformScreen() {
  const {
    locale,
    t,
    TAB_LABELS,
    user,
    tab,
    setTab,
    notice,
    setNotice,
    settings,
    setSettings,
    isAdmin,
    shops,
    products,
    orders,
    disputes,
    payouts,
    shopStatus,
    productStatus,
    resolve,
    payoutPaid,
    saveSettings,
    s,
    formatDate,
    formatMoney,
    fmt,
    productTitle,
    shopName,
  } = usePlatformScreen();
  if (!user)
    return (
      <div className={styles.root}>
        <RequireLogin what={t.platform.openPlatformAdmin} locale={locale} />
      </div>
    );
  if (!isAdmin) {
    return (
      <div className={styles.containerCentered}>
        <p className={styles.paragraphStrong}>{t.platform.adminOnly}</p>
        <p className={styles.paragraph}>{t.platform.loginHint}</p>
      </div>
    );
  }
  return (
    <div className={styles.container}>
      <h1 className={styles.headingStrong}>👑 {t.platform.title}</h1>
      <p className={styles.paragraph}>{t.platform.subtitle}</p>
      <nav className={styles.navRow} aria-label={t.platform.title}>
        {TABS.map((tabName) => (
          <button
            key={tabName}
            onClick={() => setTab(tabName)}
            className={`${styles.buttonPill}${tab === tabName ? styles.button : styles.button2}`}
          >
            {TAB_LABELS[tabName]}
            {tabName === "Disputes" && s?.openDisputes ? ` (${s.openDisputes})` : ""}
          </button>
        ))}
      </nav>
      {notice && <p className={styles.paragraphStrong2}>{notice}</p>}

      <div className={styles.container2}>
        {tab === "Overview" &&
          (s ? (
            <div className={styles.containerGrid}>
              {[
                { label: t.platform.gmvLabel, value: formatMoney(s.gmvCents), icon: "🧾" },
                {
                  label: fmt(t.platform.commissionEarned, { rate: Math.round(s.commissionRate * 100) }),
                  value: formatMoney(s.commissionCents),
                  icon: "💰",
                },
                { label: t.platform.orders, value: String(s.ordersCount), icon: "📦" },
                { label: t.platform.openDisputes, value: String(s.openDisputes), icon: "⚖️" },
                { label: t.platform.buyers, value: String(s.buyersCount), icon: "🧸" },
                { label: t.platform.sellers, value: String(s.sellersCount), icon: "🏪" },
                { label: t.platform.shops, value: String(s.shopsCount), icon: "🏬" },
                { label: t.platform.products, value: String(s.productsCount), icon: "🧸" },
              ].map((c) => (
                <div key={c.label} className={styles.containerCard}>
                  <p className={styles.paragraph2}>{c.icon}</p>
                  <p className={styles.paragraphStrong3}>{c.value}</p>
                  <p className={styles.paragraph3}>{c.label}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.paragraphCentered}>{t.common.loading}</p>
          ))}

        {tab === "Shops" && (
          <div className={styles.container3}>
            {(shops.data ?? []).map((shop) => (
              <article key={shop.id} className={styles.cardCard}>
                <div className={styles.containerRow} style={{ backgroundColor: shop.brandColor }}>
                  {shopName(shop, locale).charAt(0)}
                </div>
                <div className={styles.containerRow2}>
                  <p className={styles.paragraphStrong4}>
                    <Link href={`/shop/${shop.slug}`} className={styles.link}>
                      {shopName(shop, locale)}
                    </Link>{" "}
                    <StatusBadge status={shop.status} locale={locale} />
                  </p>
                  <p className={styles.paragraph4}>
                    {shop.ownerEmail} ·{" "}
                    {fmt(t.platform.shopLine, {
                      products: shop.productsCount,
                      orders: shop.ordersCount,
                      revenue: formatMoney(shop.revenueCents),
                      commission: formatMoney(shop.commissionCents),
                    })}
                  </p>
                </div>
                <div className={styles.containerRow3}>
                  {shop.status !== "active" && (
                    <button
                      onClick={() => shopStatus.mutate({ id: shop.id, status: "active" })}
                      className={styles.buttonPill2}
                    >
                      {shop.status === "pending" ? `✅ ${t.platform.approve}` : t.platform.reactivate}
                    </button>
                  )}
                  {shop.status === "active" && (
                    <button
                      onClick={() => shopStatus.mutate({ id: shop.id, status: "suspended" })}
                      className={styles.buttonPill3}
                    >
                      {t.platform.suspend}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === "Products" && (
          <div className={styles.container3}>
            {(products.data ?? []).map((p) => (
              <article key={p.id} className={styles.cardCard2}>
                <ProductImage
                  imageUrl={p.imageUrl}
                  gradient={p.gradient}
                  emoji={p.emoji}
                  alt={productTitle(p, locale)}
                  className={styles.productImage}
                  emojiClassName={styles.productImage2}
                />
                <div className={styles.containerRow2}>
                  <p className={styles.paragraphStrong5}>{productTitle(p, locale)}</p>
                  <p className={styles.paragraph4}>
                    {p.shopName} · {formatMoney(p.priceCents)} ·{" "}
                    {fmt(t.common.sold, { count: p.soldCount.toLocaleString() })}
                  </p>
                </div>
                <StatusBadge status={p.status} locale={locale} />
                {p.status === "active" ? (
                  <button
                    onClick={() => productStatus.mutate({ id: p.id, status: "hidden" })}
                    className={styles.buttonPill3}
                  >
                    {t.platform.hideListing}
                  </button>
                ) : (
                  <button
                    onClick={() => productStatus.mutate({ id: p.id, status: "active" })}
                    className={styles.buttonPill2}
                  >
                    {t.platform.reactivate}
                  </button>
                )}
              </article>
            ))}
          </div>
        )}

        {tab === "Orders" && (
          <div className={styles.container3}>
            {(orders.data ?? []).map((o) => (
              <article key={o.id} className={styles.containerCard}>
                <div className={styles.containerRow4}>
                  <p className={styles.paragraphStrong4}>
                    {o.id} · {o.email} ·{" "}
                    {o.paymentMethod === "cod"
                      ? `💵 ${t.common.cod}`
                      : o.paymentMethod === "paddle"
                        ? "💳 Paddle"
                        : "💳 Stripe"}
                  </p>
                  <div className={styles.containerRow5}>
                    <span className={styles.paragraphStrong4}>{formatMoney(o.totalCents)}</span>
                    <StatusBadge status={o.status} locale={locale} />
                  </div>
                </div>
                <ul className={styles.list}>
                  {o.subOrders.map((sub) => (
                    <li key={sub.id} className={styles.itemRow}>
                      <span>
                        🏪 {sub.shopName}:{" "}
                        {sub.items.map((i) => `${productTitle(i, locale)} ×${i.quantity}`).join(", ")}
                      </span>
                      <span>
                        {fmt(t.platform.commissionLine, { amount: formatMoney(sub.commissionCents) })} ·{" "}
                        <StatusBadge status={sub.status} locale={locale} />
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}

        {tab === "Disputes" && (
          <div className={styles.container3}>
            {(disputes.data ?? []).length === 0 && (
              <p className={styles.paragraphCentered}>{t.platform.noDisputes}</p>
            )}
            {(disputes.data ?? []).map((d) => (
              <article key={d.id} className={styles.containerCard}>
                <div className={styles.containerRow4}>
                  <p className={styles.paragraphStrong4}>{d.reason}</p>
                  <StatusBadge status={d.status} locale={locale} />
                </div>
                <p className={styles.paragraph5}>
                  {d.shopName} · {fmt(t.account.order, { id: d.orderId })} · {formatDate(d.createdAt)}
                </p>
                <p className={styles.paragraph6}>{d.description}</p>
                {d.aiSummary && <p className={styles.paragraph7}>🤖 {d.aiSummary}</p>}
                {d.resolutionNote && (
                  <p className={styles.paragraph6}>
                    <span className={styles.paragraphStrong4}>{t.platform.decision}</span> {d.resolutionNote}
                  </p>
                )}
                {d.status === "open" && (
                  <div className={styles.containerRow6}>
                    <button
                      onClick={() => resolve.mutate({ id: d.id, status: "resolved" })}
                      className={styles.buttonPill4}
                    >
                      {t.platform.resolveForBuyer}
                    </button>
                    <button
                      onClick={() => resolve.mutate({ id: d.id, status: "rejected" })}
                      className={styles.buttonPill5}
                    >
                      {t.platform.rejectDispute}
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {tab === "Payouts" && (
          <div className={styles.container3}>
            <p className={styles.paragraph8}>{t.platform.payoutsNote}</p>
            {(payouts.data ?? []).length === 0 && (
              <p className={styles.paragraphCentered2}>{t.platform.noPayoutRequests}</p>
            )}
            {(payouts.data ?? []).map((p) => (
              <article key={p.id} className={styles.cardCard3}>
                <div>
                  <p className={styles.paragraphStrong4}>
                    {formatMoney(p.amountCents)} → {p.shopName}
                  </p>
                  <p className={styles.paragraph4}>
                    {p.note} · {formatDate(p.createdAt)}
                  </p>
                </div>
                <div className={styles.containerRow7}>
                  <StatusBadge status={p.status} locale={locale} />
                  {p.status === "pending" && (
                    <button onClick={() => payoutPaid.mutate(p.id)} className={styles.buttonPill2}>
                      {t.platform.markManuallyPaid}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === "Settings" && s && (
          <form
            className={styles.formCard}
            onSubmit={(e) => {
              e.preventDefault();
              setNotice(null);
              saveSettings.mutate();
            }}
          >
            <h2 className={styles.headingStrong2}>{t.platform.marketplaceSettings}</h2>
            <div>
              <label className={labelCls}>
                {fmt(t.platform.commissionRateCurrent, { rate: Math.round(s.commissionRate * 100) })}
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                max={50}
                className={inputCls}
                placeholder={String(Math.round(s.commissionRate * 100))}
                value={settings.commissionPercent}
                onChange={(e) => setSettings({ ...settings, commissionPercent: e.target.value })}
              />
              <p className={styles.paragraph9}>{t.platform.commissionNote}</p>
            </div>
            <div>
              <label className={labelCls}>
                {fmt(t.platform.codFeeCurrent, { amount: formatMoney(s.codFeeCents) })}
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={100}
                className={inputCls}
                placeholder={(s.codFeeCents / 100).toFixed(2)}
                value={settings.codFeeUsd}
                onChange={(e) => setSettings({ ...settings, codFeeUsd: e.target.value })}
              />
              <p className={styles.paragraph9}>{t.platform.codFeeNote}</p>
            </div>
            <button disabled={saveSettings.isPending} className={styles.buttonPill6}>
              {saveSettings.isPending ? t.common.saving : t.platform.saveSettings}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

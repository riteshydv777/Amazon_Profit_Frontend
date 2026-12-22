import { useState } from "react";
import { useNavigate } from "react-router-dom";

function formatMarketplace(code) {
  if (!code) return "Amazon (FBA)";
  return String(code).replace("AMAZON_", "Amazon ").replace("_", " ");
}

function ProductImageBox({ imageUrl, productName, size = "lg" }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const imgFailed = Boolean(imageUrl) && failedUrl === imageUrl;
  const hasValidUrl =
    imageUrl &&
    !imgFailed &&
    (imageUrl.startsWith("http://") || imageUrl.startsWith("https://") || imageUrl.startsWith("/"));

  const dims = size === "thumb" ? "h-10 w-10 rounded-xl" : "aspect-square w-full rounded-2xl";

  return (
    <div
      className={`relative overflow-hidden border border-white/90 bg-white/85 flex items-center justify-center shadow-sm ${dims}`}
    >
      {hasValidUrl ? (
        <img
          src={imageUrl}
          alt={productName || "Product"}
          onError={() => setFailedUrl(imageUrl)}
          className="h-full w-full object-contain p-1.5"
        />
      ) : (
        <div className="flex flex-col items-center justify-center text-orange-400/80 p-2 text-center">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className={size === "thumb" ? "h-5 w-5" : "h-11 w-11"}
          >
            <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
            <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
          </svg>
          {size !== "thumb" && (
            <span className="text-[10px] font-semibold text-slate-400 mt-1">No Image in Report</span>
          )}
        </div>
      )}
    </div>
  );
}

export default function FloatingProductCard({
  products = [],
  onClose,
  onOpenFullReport,
  onTriggerActionPlan,
  inlineMode = false,
}) {
  const navigate = useNavigate();
  const [selection, setSelection] = useState({ list: products, index: 0 });
  const activeIndex = selection.list === products ? selection.index : 0;

  if (!Array.isArray(products) || products.length === 0) return null;

  const safeIdx = Math.min(activeIndex, products.length - 1);
  const item = products[safeIdx];
  const isLoss = Number(item.netProfit || 0) <= 0;
  const recs = Array.isArray(item.recommendations) ? item.recommendations : [];

  const wrapperClass = inlineMode
    ? "ritron-floating-in glass-spotlight-card relative p-4 sm:p-5 space-y-3.5"
    : "ritron-floating-in fixed inset-x-3 bottom-3 md:inset-x-auto md:bottom-6 md:right-6 z-40 md:w-[470px] max-h-[84vh] overflow-y-auto glass-spotlight-card p-5 space-y-3.5";

  return (
    <aside aria-label="Product Intelligence" className={wrapperClass}>
      {/* Top Header: Orange Product Intelligence Pill + LIVE DATA Pill + Action Controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-1 text-xs font-bold text-white shadow-sm shadow-orange-500/25">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-3.5 w-3.5">
              <path d="M4 20h16M7 16v-5M12 16V7M17 16v-8" />
            </svg>
            <span>Product Intelligence</span>
          </span>

          <span className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Live Data</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (item.detailRoute?.startsWith("/productiq/")) {
                navigate(item.detailRoute);
              } else {
                onOpenFullReport?.();
              }
            }}
            aria-label="Expand full analysis"
            title="View full analysis"
            className="glass-pill flex h-7 w-7 items-center justify-center rounded-full text-slate-600 hover:text-orange-700"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
            </svg>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close product card"
            className="glass-pill flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-slate-600 hover:text-orange-700"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Main Split: Left Authentic Image + Thumbnail Carousel | Right Details + 2x2 KPIs */}
      <div className="grid gap-4 sm:grid-cols-[146px_1fr] items-start">
        <div className="space-y-2.5">
          <ProductImageBox imageUrl={item.imageUrl} productName={item.productName} />

          {products.length > 1 && (
            <div className="flex items-center justify-between gap-1">
              <button
                type="button"
                aria-label="Previous product"
                onClick={() =>
                  setSelection({ list: products, index: (safeIdx - 1 + products.length) % products.length })
                }
                className="glass-pill flex h-7 w-6 items-center justify-center rounded-lg text-xs font-bold text-slate-600 hover:text-orange-600"
              >
                ‹
              </button>
              <div className="flex items-center gap-1 overflow-hidden">
                {products.slice(0, 3).map((p, idx) => (
                  <button
                    key={p.sku + idx}
                    type="button"
                    onClick={() => setSelection({ list: products, index: idx })}
                    className={`rounded-xl border transition ${
                      safeIdx === idx ? "border-orange-500 ring-1 ring-orange-400" : "border-white/80 opacity-75"
                    }`}
                  >
                    <ProductImageBox imageUrl={p.imageUrl} productName={p.productName} size="thumb" />
                  </button>
                ))}
              </div>
              <button
                type="button"
                aria-label="Next product"
                onClick={() =>
                  setSelection({ list: products, index: (safeIdx + 1) % products.length })
                }
                className="glass-pill flex h-7 w-6 items-center justify-center rounded-lg text-xs font-bold text-slate-600 hover:text-orange-600"
              >
                ›
              </button>
            </div>
          )}
        </div>

        {/* Right Info Column */}
        <div className="min-w-0 space-y-2.5">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight line-clamp-2">
              {item.productName}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="font-mono font-semibold text-slate-700">SKU: {item.sku}</span>
              <span className="glass-pill rounded-lg px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                {formatMarketplace(item.marketplace)}
              </span>
            </div>
          </div>

          {/* 2x2 Frosted Metric Tiles */}
          <div className="grid grid-cols-2 gap-2">
            <div className="glass-pill rounded-2xl p-2.5 flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-100/90 text-orange-600 text-xs font-bold">
                ₹
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-slate-500">Sales</p>
                <p className="text-sm font-extrabold font-mono-num text-slate-900 truncate">
                  {item.salesFormatted || "—"}
                </p>
              </div>
            </div>

            <div
              className={`rounded-2xl border p-2.5 flex items-center gap-2 ${
                isLoss ? "border-rose-200/80 bg-rose-50/75" : "border-emerald-200/80 bg-emerald-50/75"
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                  isLoss ? "bg-rose-100 text-rose-600" : "bg-emerald-100 text-emerald-600"
                }`}
              >
                {isLoss ? "↘" : "↗"}
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-slate-500">Net Profit</p>
                <p
                  className={`text-sm font-extrabold font-mono-num truncate ${
                    isLoss ? "text-rose-600" : "text-emerald-600"
                  }`}
                >
                  {item.netProfitFormatted || "—"}
                </p>
              </div>
            </div>

            <div className="glass-pill rounded-2xl p-2.5 flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100/90 text-amber-700 text-xs font-bold">
                %
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-slate-500">Margin</p>
                <p
                  className={`text-sm font-extrabold font-mono-num truncate ${
                    isLoss ? "text-rose-600" : "text-orange-600"
                  }`}
                >
                  {item.profitMarginPct ?? 0}%
                </p>
              </div>
            </div>

            <div className="glass-pill rounded-2xl p-2.5 flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-600 text-xs font-bold">
                ◫
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-slate-500">Units Sold</p>
                <p className="text-sm font-extrabold font-mono-num text-slate-900 truncate">
                  {item.unitsSold ?? "N/A"}
                </p>
              </div>
            </div>
          </div>

          {/* Compact RITRON Insight Box */}
          <div className="rounded-2xl border border-orange-200/75 bg-white/70 p-2.5 space-y-1">
            <p className="text-[11px] font-bold text-orange-700 flex items-center gap-1">
              <span>✦</span>
              <span>RITRON Insight</span>
            </p>
            <p className="text-xs text-slate-700 leading-relaxed">{item.insight}</p>
          </div>
        </div>
      </div>

      {/* Recommended Actions Check Pills */}
      {recs.length > 0 && (
        <div className="space-y-1.5 pt-1 border-t border-orange-200/50">
          <p className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
            <span className="text-orange-600">◎</span>
            <span>Recommended Actions</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {recs.slice(0, 4).map((r, i) => (
              <span
                key={i}
                className="glass-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-slate-700"
              >
                <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-orange-500 text-[9px] font-bold text-white">
                  ✓
                </span>
                {r}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Dual Bottom Action CTAs */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            if (item.detailRoute?.startsWith("/productiq/")) {
              navigate(item.detailRoute);
            } else {
              onOpenFullReport?.();
            }
          }}
          className="btn-shimmer flex-1 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-orange-500/20 hover:from-orange-600 hover:to-amber-600"
        >
          View Full Analysis →
        </button>
        <button
          type="button"
          onClick={() => onTriggerActionPlan?.(item)}
          className="glass-pill rounded-2xl px-4 py-2.5 text-xs font-semibold text-slate-700 hover:text-orange-700"
        >
          Margin Recovery Plan
        </button>
      </div>
    </aside>
  );
}

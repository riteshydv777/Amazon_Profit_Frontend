import { Link } from "react-router-dom";
import ResearchStatusBadge from "./ResearchStatusBadge";
import ConfidenceIndicator from "./ConfidenceIndicator";
import { formatMoney } from "../utils/productIqHelpers";

export default function ProductCard({ product }) {
  const scoreVal = product.latestOpportunityScore != null ? Number(product.latestOpportunityScore) : null;
  const scoreRing =
    scoreVal == null
      ? "bg-slate-100 text-slate-500 ring-slate-200"
      : scoreVal >= 70
      ? "bg-emerald-50 text-emerald-700 ring-emerald-300"
      : scoreVal >= 45
      ? "bg-amber-50 text-amber-700 ring-amber-300"
      : "bg-rose-50 text-rose-700 ring-rose-300";

  return (
    <div className="group rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.03)] hover:border-orange-300 hover:shadow-[0_14px_34px_rgba(234,88,12,0.10)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4">
      <div className="space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <ResearchStatusBadge status={product.status} />
            {product.latestRecommendation && (
              <ResearchStatusBadge status={product.latestRecommendation} />
            )}
          </div>
          <div
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-extrabold tabular-nums ring-1 ring-inset ${scoreRing}`}
            title="Opportunity Score"
          >
            <span>{scoreVal != null ? Math.round(scoreVal) : "—"}</span>
            <span className="text-[10px] font-medium opacity-70">/100</span>
          </div>
        </div>

        <div>
          <Link
            to={`/productiq/products/${product.id}`}
            className="text-base font-extrabold tracking-tight text-slate-900 group-hover:text-orange-600 transition line-clamp-2"
          >
            {product.productName}
          </Link>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono font-semibold text-slate-700">
              {product.asin || "NO ASIN"}
            </span>
            <span>•</span>
            <span className="truncate">{product.category || "Uncategorized"}</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-100 bg-slate-50/80 p-3 text-xs">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Price</p>
            <p className="mt-0.5 font-bold tabular-nums text-slate-900">
              {formatMoney(product.sellingPrice, product.marketplace)}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Est. Margin</p>
            <p className="mt-0.5 font-bold tabular-nums text-emerald-700">
              {product.estimatedProfitMargin != null ? `${product.estimatedProfitMargin}%` : "—"}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Net Profit</p>
            <p className="mt-0.5 font-bold tabular-nums text-slate-900">
              {product.estimatedNetProfit != null
                ? formatMoney(product.estimatedNetProfit, product.marketplace)
                : "—"}
            </p>
          </div>
        </div>

        <ConfidenceIndicator
          level={product.latestConfidence || "LOW"}
          completenessPct={product.latestCompletenessPct || 0}
        />
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
        <span className="text-[11px] font-medium text-slate-500 tabular-nums">
          {product.competitorCount || 0} comp • {product.keywordCount || 0} kw •{" "}
          {product.supplierCount || 0} sup
        </span>
        <Link
          to={`/productiq/products/${product.id}`}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-white group-hover:bg-orange-600 transition"
        >
          Open →
        </Link>
      </div>
    </div>
  );
}

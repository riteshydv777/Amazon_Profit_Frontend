import DataSourceLabel from "./DataSourceLabel";
import { formatMoney } from "../utils/productIqHelpers";

export default function CompetitorTable({
  competitors = [],
  summary,
  intelligence,
  marketplace = "AMAZON_IN",
  onDelete,
}) {
  const detailsById = new Map((intelligence?.competitorDetails || []).map((d) => [d.id, d]));
  const maxSales = Math.max(1, ...competitors.map((c) => Number(c.estimatedMonthlySales || 0)));

  const strengths = intelligence?.competitorStrengths || [];
  const weaknesses = intelligence?.competitorWeaknesses || [];
  const gaps = intelligence?.competitiveGaps || [];

  return (
    <div className="space-y-4">
      {summary && (
        <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)] space-y-4">
          <div className="grid gap-3 sm:grid-cols-5 text-xs">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Tracked Competitors</p>
              <p className="mt-1 text-xl font-black tabular-nums text-slate-900">{summary.count}</p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Avg Price</p>
              <p className="mt-1 text-xl font-black tabular-nums text-slate-900">
                {summary.count > 0 && summary.avgPrice > 0 ? formatMoney(summary.avgPrice, marketplace) : "UNAVAILABLE"}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Avg Product Reviews</p>
              <p className="mt-1 text-xl font-black tabular-nums text-slate-900">
                {summary.count > 0 ? summary.avgReviews : "UNAVAILABLE"}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Low-Review (&lt;700)</p>
              <p className="mt-1 text-xl font-black tabular-nums text-emerald-800">
                {summary.lowReviewCompetitors}
              </p>
            </div>
            <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/70 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">Leaders (&gt;10k)</p>
              <p className="mt-1 text-xl font-black tabular-nums text-indigo-800">
                {summary.highReviewCompetitors}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-xs text-amber-950">
            <strong className="font-bold">Pricing Opportunity:</strong> {summary.pricingOpportunity}
            <div className="mt-1 text-[11px] text-amber-800">{summary.disclaimer}</div>
          </div>

          {(strengths.length > 0 || weaknesses.length > 0 || gaps.length > 0) && (
            <div className="grid gap-3 md:grid-cols-3 text-xs">
              <InsightMini title="Competitor Strengths" items={strengths} tone="slate" />
              <InsightMini title="Competitor Weaknesses" items={weaknesses} tone="rose" />
              <InsightMini title="Competitive & Differentiation Gaps" items={gaps} tone="emerald" />
            </div>
          )}
        </div>
      )}

      {/* Visual Competitor Sales & Review Comparison Bars */}
      {competitors.length > 0 && (
        <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
              Competitor Velocity (Est. Sales) vs. Product Review Moat
            </h4>
            <span className="text-[11px] text-slate-400">Green = &lt;700 reviews • Indigo = &gt;10k leader</span>
          </div>
          <div className="space-y-2.5">
            {competitors.map((c) => {
              const pct = Math.min(100, Math.round(((c.estimatedMonthlySales || 0) / maxSales) * 100));
              const isLowReview = c.reviewCount != null && c.reviewCount < 700;
              const isLeader = c.reviewCount != null && c.reviewCount > 10000;
              return (
                <div key={c.id} className="text-xs">
                  <div className="flex justify-between mb-1">
                    <span className="font-semibold text-slate-800 truncate max-w-[60%]">
                      {c.productName} {c.competitorAsin ? `(${c.competitorAsin})` : ""}
                    </span>
                    <span className="text-slate-600 tabular-nums">
                      {c.estimatedMonthlySales != null ? `Est. ${c.estimatedMonthlySales} units/mo` : "Sales: UNAVAILABLE"} •{" "}
                      <span className={isLowReview ? "text-emerald-700 font-bold" : isLeader ? "text-indigo-700 font-bold" : "font-medium"}>
                        {c.reviewCount != null ? `${c.reviewCount} reviews` : "Reviews: UNAVAILABLE"}
                      </span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isLowReview ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                          : isLeader ? "bg-gradient-to-r from-indigo-500 to-violet-500"
                          : "bg-gradient-to-r from-orange-500 to-amber-500"
                      }`}
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Detailed Competitor Table */}
      <div className="glass-panel overflow-x-auto">
        <table className="min-w-full divide-y divide-orange-100 text-xs">
          <thead className="bg-orange-50/85 border-b border-orange-200/70 text-left text-[11px] font-bold uppercase tracking-wider text-slate-700">
            <tr>
              <th className="px-4 py-3.5">Competitor / ASIN</th>
              <th className="px-4 py-3.5">Price &amp; Positioning</th>
              <th className="px-4 py-3.5">Rating / Reviews</th>
              <th className="px-4 py-3.5">Est. Sales &amp; Rev</th>
              <th className="px-4 py-3.5">Strengths &amp; Weaknesses</th>
              <th className="px-4 py-3.5">Source</th>
              <th className="px-4 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {competitors.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No competitors added yet. Use manual entry, CSV/Excel import, or smart Quick Paste above.
                </td>
              </tr>
            ) : (
              competitors.map((c) => {
                const detail = detailsById.get(c.id);
                return (
                  <tr key={c.id} className="hover:bg-orange-50/30 transition">
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{c.productName}</p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        {c.competitorAsin || "UNAVAILABLE"} {c.brand ? `• ${c.brand}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold tabular-nums text-slate-900">
                        {c.sellingPrice != null ? formatMoney(c.sellingPrice, marketplace) : "UNAVAILABLE"}
                      </p>
                      {detail?.marketPositioning && detail.marketPositioning !== "UNAVAILABLE" && (
                        <p className="text-[10px] font-semibold text-orange-700">{detail.marketPositioning}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p className="tabular-nums text-slate-800">
                        {c.rating != null ? `${c.rating}★` : "UNAVAILABLE"} • {c.reviewCount != null ? `${c.reviewCount} rev` : "UNAVAILABLE"}
                      </p>
                      {detail?.reviewMoatTier && (
                        <p className="text-[10px] text-slate-500">{detail.reviewMoatTier}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <div>{c.estimatedMonthlySales != null ? `${c.estimatedMonthlySales}/mo` : "UNAVAILABLE"}</div>
                      <div className="text-[11px] text-slate-500">
                        {c.estimatedMonthlyRevenue != null ? formatMoney(c.estimatedMonthlyRevenue, marketplace) : "UNAVAILABLE"}
                      </div>
                      {c.salesEstimated && c.estimatedMonthlySales != null && (
                        <span className="inline-block mt-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                          ESTIMATED
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 max-w-xs text-[11px]">
                      {detail ? (
                        <div className="space-y-0.5">
                          <p className="text-emerald-800"><strong>+:</strong> {detail.strengthSummary}</p>
                          <p className="text-rose-700"><strong>-:</strong> {detail.weaknessSummary}</p>
                        </div>
                      ) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <DataSourceLabel source={c.dataSource} estimated={c.salesEstimated} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {onDelete && (
                        <button type="button" onClick={() => onDelete(c.id)} className="text-rose-600 font-semibold hover:underline">
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InsightMini({ title, items, tone }) {
  const cls = tone === "rose"
    ? "border-rose-200 bg-rose-50/50 text-rose-950"
    : tone === "emerald"
      ? "border-emerald-200 bg-emerald-50/50 text-emerald-950"
      : "border-slate-200 bg-slate-50 text-slate-900";
  return (
    <div className={`rounded-2xl border p-3.5 space-y-1.5 ${cls}`}>
      <p className="font-bold">{title}</p>
      <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-700">
        {items.map((it, idx) => <li key={idx}>{it}</li>)}
      </ul>
    </div>
  );
}

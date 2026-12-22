import DataSourceLabel from "./DataSourceLabel";
import { formatMoney } from "../utils/productIqHelpers";

export default function CompetitorTable({
  competitors = [],
  summary,
  marketplace = "AMAZON_IN",
  onDelete,
}) {
  const maxSales = Math.max(
    1,
    ...competitors.map((c) => Number(c.estimatedMonthlySales || 0))
  );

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
                {formatMoney(summary.avgPrice, marketplace)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Avg Product Reviews</p>
              <p className="mt-1 text-xl font-black tabular-nums text-slate-900">{summary.avgReviews}</p>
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
              const pct = Math.min(
                100,
                Math.round(((c.estimatedMonthlySales || 0) / maxSales) * 100)
              );
              const isLowReview = c.reviewCount != null && c.reviewCount < 700;
              const isLeader = c.reviewCount != null && c.reviewCount > 10000;
              return (
                <div key={c.id} className="text-xs">
                  <div className="flex justify-between mb-1">
                    <span className="font-semibold text-slate-800 truncate max-w-[60%]">
                      {c.productName} {c.competitorAsin ? `(${c.competitorAsin})` : ""}
                    </span>
                    <span className="text-slate-600 tabular-nums">
                      Est. {c.estimatedMonthlySales ?? "—"} units/mo •{" "}
                      <span
                        className={
                          isLowReview
                            ? "text-emerald-700 font-bold"
                            : isLeader
                            ? "text-indigo-700 font-bold"
                            : "font-medium"
                        }
                      >
                        {c.reviewCount ?? "—"} reviews
                      </span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isLowReview
                          ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                          : isLeader
                          ? "bg-gradient-to-r from-indigo-500 to-violet-500"
                          : "bg-gradient-to-r from-orange-500 to-amber-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Competitor Table */}
      <div className="overflow-x-auto rounded-3xl border border-slate-200/90 bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Competitor Product</th>
              <th className="px-4 py-3.5">Price</th>
              <th className="px-4 py-3.5">Rating / Reviews</th>
              <th className="px-4 py-3.5">Est. Monthly Sales &amp; Rev</th>
              <th className="px-4 py-3.5">Source</th>
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {competitors.map((c) => (
              <tr key={c.id} className="hover:bg-orange-50/30 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="font-bold text-slate-900">{c.productName}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    <span className="font-mono">{c.competitorAsin || "—"}</span> • Brand: {c.brand || "—"}
                  </div>
                </td>
                <td className="px-4 py-3.5 font-bold tabular-nums text-slate-900">
                  {formatMoney(c.sellingPrice, marketplace)}
                </td>
                <td className="px-4 py-3.5 tabular-nums">
                  <div className="font-semibold text-amber-700">{c.rating != null ? `★ ${c.rating}` : "—"}</div>
                  <div className="text-[11px] text-slate-500">
                    {c.reviewCount != null ? `${c.reviewCount} product reviews` : "—"}
                  </div>
                </td>
                <td className="px-4 py-3.5 tabular-nums">
                  <div className="font-semibold text-slate-900">{c.estimatedMonthlySales ?? "—"} units (Est.)</div>
                  <div className="text-[11px] text-slate-500">
                    {formatMoney(c.estimatedMonthlyRevenue, marketplace)}
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <DataSourceLabel
                    source={c.dataSource}
                    date={c.collectionDate}
                    estimated={c.salesEstimated}
                  />
                </td>
                <td className="px-5 py-3.5 text-right">
                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(c.id)}
                      className="rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100"
                    >
                      Remove
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {competitors.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                  No competitors added yet. Add listings manually, upload CSV/Excel, or use Quick Paste above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

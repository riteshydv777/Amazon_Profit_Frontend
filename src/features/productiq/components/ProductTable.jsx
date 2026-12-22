import { Link } from "react-router-dom";
import ResearchStatusBadge from "./ResearchStatusBadge";
import { formatDate, formatMoney } from "../utils/productIqHelpers";

export default function ProductTable({
  products = [],
  onDuplicate,
  onArchive,
  onDelete,
}) {
  if (!products.length) {
    return (
      <div className="rounded-3xl border border-dashed border-orange-200 bg-white p-12 text-center text-sm text-slate-500">
        No products match your filters. Add a product from Product Discovery or click <strong>Load Sample Data</strong> above.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-3xl border border-slate-200/90 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-5 py-3.5">Product</th>
            <th className="px-4 py-3.5">Status</th>
            <th className="px-4 py-3.5">Price &amp; Margin</th>
            <th className="px-4 py-3.5">Research Depth</th>
            <th className="px-4 py-3.5">Acid Test</th>
            <th className="px-4 py-3.5">Opp. Score</th>
            <th className="px-4 py-3.5">Updated</th>
            <th className="px-5 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {products.map((p) => {
            const sc = p.latestOpportunityScore != null ? Math.round(Number(p.latestOpportunityScore)) : null;
            return (
              <tr key={p.id} className="hover:bg-orange-50/40 transition-colors">
                <td className="px-5 py-3.5">
                  <Link
                    to={`/productiq/products/${p.id}`}
                    className="font-bold text-slate-900 hover:text-orange-600 transition"
                  >
                    {p.productName}
                  </Link>
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
                      {p.asin || "NO ASIN"}
                    </span>
                    <span>•</span>
                    <span>{p.category || "No Category"}</span>
                    <span>•</span>
                    <span>{p.marketplace}</span>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <ResearchStatusBadge status={p.status} />
                </td>
                <td className="px-4 py-3.5 font-bold tabular-nums text-slate-900">
                  {formatMoney(p.sellingPrice, p.marketplace)}
                  {p.estimatedProfitMargin != null && (
                    <div className="mt-0.5 text-[11px] font-semibold text-emerald-700">
                      {p.estimatedProfitMargin}% margin
                    </div>
                  )}
                </td>
                <td className="px-4 py-3.5 text-slate-600 tabular-nums">
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                      {p.competitorCount || 0} comp
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                      {p.keywordCount || 0} kw
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                      {p.supplierCount || 0} sup
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  {p.latestAcidTestStatus ? (
                    <ResearchStatusBadge status={p.latestAcidTestStatus} />
                  ) : (
                    <span className="text-slate-400">Not run</span>
                  )}
                </td>
                <td className="px-4 py-3.5">
                  {sc != null ? (
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold tabular-nums text-slate-900">{sc}/100</span>
                      <div className="h-1.5 w-14 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            sc >= 70 ? "bg-emerald-500" : sc >= 45 ? "bg-amber-500" : "bg-rose-500"
                          }`}
                          style={{ width: `${Math.min(100, sc)}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-slate-500 tabular-nums">{formatDate(p.updatedAt)}</td>
                <td className="px-5 py-3.5 text-right">
                  <div className="inline-flex flex-wrap justify-end gap-1.5">
                    <Link
                      to={`/productiq/products/${p.id}`}
                      className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-orange-600 transition"
                    >
                      Open
                    </Link>
                    {onDuplicate && (
                      <button
                        type="button"
                        onClick={() => onDuplicate(p.id)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Duplicate
                      </button>
                    )}
                    {onArchive && !p.archived && (
                      <button
                        type="button"
                        onClick={() => onArchive(p.id)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
                      >
                        Archive
                      </button>
                    )}
                    {onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(p.id)}
                        className="rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

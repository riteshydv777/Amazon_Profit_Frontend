import ResearchStatusBadge from "./ResearchStatusBadge";
import { formatMoney } from "../utils/productIqHelpers";

export default function SupplierComparison({
  suppliers = [],
  recommendedSupplier,
  recommendationNote,
  marketplace = "AMAZON_IN",
  onSetPrimary,
  onDelete,
}) {
  return (
    <div className="space-y-4">
      {recommendedSupplier && (
        <div className="relative overflow-hidden rounded-3xl border border-emerald-300/80 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 p-5 text-white text-xs space-y-1.5 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-400/30">
                Best Overall Value
              </span>
              <span className="font-extrabold text-sm text-white">
                {recommendedSupplier.supplierName}
                {recommendedSupplier.companyName ? ` (${recommendedSupplier.companyName})` : ""}
              </span>
            </div>
            <span className="rounded-full bg-emerald-500 px-3 py-1 text-[11px] font-extrabold text-slate-950 tabular-nums">
              Landed: {formatMoney(recommendedSupplier.landedCostPerUnit, marketplace)}/unit
            </span>
          </div>
          <p className="text-slate-300">{recommendationNote}</p>
        </div>
      )}

      {suppliers.length > 0 && suppliers.length < 3 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-900">
          Tip: Add at least <strong>3 suppliers</strong> ({3 - suppliers.length} more) for full ProductIQ supplier comparison.
        </div>
      )}

      <div className="overflow-x-auto rounded-3xl border border-slate-200/90 bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Supplier</th>
              <th className="px-4 py-3.5">Unit Cost</th>
              <th className="px-4 py-3.5">Ship + Pack</th>
              <th className="px-4 py-3.5">Landed Cost</th>
              <th className="px-4 py-3.5">MOQ / Lead Time</th>
              <th className="px-4 py-3.5">Quality</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {suppliers.map((s) => {
              const isRec = recommendedSupplier?.id === s.id;
              return (
                <tr key={s.id} className={isRec ? "bg-emerald-50/30" : "hover:bg-orange-50/30 transition-colors"}>
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-slate-900 flex flex-wrap items-center gap-1.5">
                      <span>{s.supplierName}</span>
                      {s.selectedPrimary && (
                        <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-800 ring-1 ring-orange-200">
                          PRIMARY
                        </span>
                      )}
                      {isRec && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 ring-1 ring-emerald-200">
                          BEST VALUE
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {s.companyName || "—"} • {s.location || "—"}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-semibold tabular-nums text-slate-800">
                    {formatMoney(s.productCost, marketplace)}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600 tabular-nums">
                    {formatMoney(s.shippingCost, marketplace)} +{" "}
                    {formatMoney(s.packagingCost, marketplace)}
                  </td>
                  <td className="px-4 py-3.5 font-extrabold tabular-nums text-slate-900">
                    {formatMoney(s.landedCostPerUnit, marketplace)}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600 tabular-nums">
                    MOQ: {s.moq ?? "—"} • {s.leadTimeDays ? `${s.leadTimeDays}d` : "—"}
                  </td>
                  <td className="px-4 py-3.5">
                    <ResearchStatusBadge status={s.qualityStatus} />
                    <div className="text-[11px] font-medium text-slate-500 mt-1 tabular-nums">
                      Quality Score: {s.qualityRating ?? 5}/10
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex gap-1.5">
                      {onSetPrimary && !s.selectedPrimary && (
                        <button
                          type="button"
                          onClick={() => onSetPrimary(s)}
                          className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-orange-600 transition"
                        >
                          Use for Profit
                        </button>
                      )}
                      {onDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(s.id)}
                          className="rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {suppliers.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                  No suppliers added yet. Add at least 3 quotes above to compare landed costs and quality.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

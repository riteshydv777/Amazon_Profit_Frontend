import ResearchStatusBadge from "./ResearchStatusBadge";
import { formatMoney } from "../utils/productIqHelpers";

export default function ProductComparisonTable({ items = [] }) {
  if (!items.length) {
    return (
      <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-8 text-center text-sm text-slate-500">
        Select 2 or more products above to compare side by side.
      </div>
    );
  }

  const maxScore = Math.max(...items.map((i) => Number(i.opportunityScore ?? -1)));
  const maxMargin = Math.max(...items.map((i) => Number(i.profitMarginPct ?? -999)));
  const minLanded = Math.min(
    ...items.filter((i) => i.landedCost != null).map((i) => Number(i.landedCost))
  );

  const metrics = [
    { label: "Status", render: (i) => <ResearchStatusBadge status={i.status} /> },
    { label: "Selling Price", render: (i) => formatMoney(i.sellingPrice) },
    { label: "Est. Monthly Demand", render: (i) => (i.estimatedMonthlyDemand != null ? `${i.estimatedMonthlyDemand} (Est.)` : "—") },
    { label: "Competition", render: (i) => i.marketCompetition || "—" },
    { label: "Avg Competitor Reviews", render: (i) => i.avgCompetitorReviews ?? "—" },
    { label: "Comp. Est. Monthly Sales", render: (i) => i.competitorEstMonthlySales ?? "—" },
    { label: "Comp. Est. Revenue", render: (i) => formatMoney(i.competitorEstMonthlyRevenue) },
    { label: "Linked Keywords", render: (i) => i.keywordCount ?? 0 },
    { label: "Supplier Unit Cost", render: (i) => formatMoney(i.supplierCost) },
    {
      label: "Landed Cost",
      render: (i) => (
        <span className={i.landedCost != null && Number(i.landedCost) === minLanded ? "font-bold text-emerald-700" : ""}>
          {formatMoney(i.landedCost)}
        </span>
      ),
    },
    { label: "Net Profit / Unit", render: (i) => formatMoney(i.netProfit) },
    {
      label: "Profit Margin",
      render: (i) => (
        <span className={i.profitMarginPct != null && Number(i.profitMarginPct) === maxMargin ? "font-bold text-emerald-700" : ""}>
          {i.profitMarginPct != null ? `${i.profitMarginPct}%` : "—"}
        </span>
      ),
    },
    { label: "ROI", render: (i) => (i.roiPct != null ? `${i.roiPct}%` : "—") },
    { label: "Acid Test", render: (i) => <ResearchStatusBadge status={i.acidTestStatus} /> },
    {
      label: "Opportunity Score",
      render: (i) => (
        <span className={i.opportunityScore != null && Number(i.opportunityScore) === maxScore ? "font-extrabold text-orange-700" : "font-semibold"}>
          {i.opportunityScore != null ? `${i.opportunityScore}/100` : "—"}
        </span>
      ),
    },
    { label: "Confidence", render: (i) => i.confidenceLevel || "LOW" },
    { label: "Recommendation", render: (i) => <ResearchStatusBadge status={i.recommendation} /> },
  ];

  return (
    <div className="glass-panel overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-orange-50/85 border-b border-orange-200/70 text-slate-900">
          <tr>
            <th className="px-4 py-3 font-extrabold">Metric</th>
            {items.map((item) => (
              <th key={item.productId} className="px-4 py-3 min-w-[180px] font-extrabold">
                <div>{item.productName}</div>
                <div className="text-[11px] font-normal text-orange-700">{item.asin || "No ASIN"}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {metrics.map((m) => (
            <tr key={m.label} className="hover:bg-orange-50/30">
              <td className="px-4 py-2.5 font-semibold text-slate-700 bg-orange-50/40 whitespace-nowrap">
                {m.label}
              </td>
              {items.map((item) => (
                <td key={item.productId} className="px-4 py-2.5 text-slate-800">
                  {m.render(item)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

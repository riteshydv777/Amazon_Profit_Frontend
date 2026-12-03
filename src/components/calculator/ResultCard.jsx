import { CheckCircleIcon, ChartBarIcon } from "../Icons";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatPercent(value) {
  return `${Number(value || 0).toFixed(2)}%`;
}

export default function ResultCard({ result }) {
  if (!result) return null;

  const netProfit = Number(result.netProfit || 0);
  const isPositive = netProfit >= 0;
  const sellingPrice =
    Number(result.sellingPrice) ||
    Number(result.taxableValue || 0) + Number(result.productGstAmount || 0);
  const cogsAndOps =
    Number(result.cogs || 0) +
    Number(result.packagingCost || 0) +
    Number(result.adsCost || 0);
  const amazonFees = Number(result.totalMarketplaceFees || 0);
  const productGst = Number(result.productGstAmount || 0);

  // Percentage split of Selling Price for visual bar
  const denom = Math.max(sellingPrice, 1);
  const cogsPct = Math.min(Math.max((cogsAndOps / denom) * 100, 0), 100);
  const feePct = Math.min(Math.max((amazonFees / denom) * 100, 0), 100);
  const gstPct = Math.min(Math.max((productGst / denom) * 100, 0), 100);
  const profitPct = isPositive
    ? Math.min(Math.max((netProfit / denom) * 100, 0), 100)
    : 0;

  const monthlyUnits = Number(result.monthlyUnits || 100);
  const monthlyNetProfit =
    result.monthlyNetProfit !== undefined
      ? Number(result.monthlyNetProfit)
      : netProfit * monthlyUnits;
  const monthlyNetSettlement =
    result.monthlyNetSettlement !== undefined
      ? Number(result.monthlyNetSettlement)
      : Number(result.netSettlement || 0) * monthlyUnits;

  const rows = [
    { label: "Taxable Value (Excl. GST)", value: formatCurrency(result.taxableValue) },
    { label: "Product GST Liability", value: formatCurrency(result.productGstAmount) },
    { label: "Referral Commission", value: formatCurrency(result.commissionAmount) },
    { label: "Closing Fee", value: formatCurrency(result.closingFee) },
    { label: "Shipping / Weight Slab Fee", value: formatCurrency(result.shippingFee) },
    { label: "18% GST on Marketplace Fees", value: formatCurrency(result.gstOnFeesAmount) },
    {
      label: "Total Amazon Fees (Incl. GST)",
      value: formatCurrency(result.totalMarketplaceFees),
      highlight: true,
    },
    {
      label: "Packaging + Ads / Unit",
      value: formatCurrency(
        Number(result.packagingCost || 0) + Number(result.adsCost || 0)
      ),
    },
    {
      label: "Net Bank Settlement / Unit",
      value: formatCurrency(result.netSettlement),
      highlight: true,
    },
  ];

  return (
    <div className="saas-warm-panel p-6 sm:p-8 space-y-6 report-rise">
      {/* Header & Top Hero Payout Badges */}
      <div className="relative z-10 flex flex-col gap-4 border-b border-orange-200/70 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-orange-400 shadow-md">
            <ChartBarIcon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium tracking-wider text-orange-700">
              Profitability &amp; Settlement Snapshot
            </p>
            <h3 className="mt-0.5 text-2xl font-semibold text-slate-900">
              Detailed Unit Economics Breakdown
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-orange-200/90 bg-white/95 px-5 py-3 text-right shadow-xs">
            <p className="text-xs font-medium text-slate-500">
              Bank Settlement / Unit
            </p>
            <p className="font-mono-num mt-0.5 text-xl sm:text-2xl font-semibold text-slate-900">
              {formatCurrency(result.netSettlement)}
            </p>
          </div>

          <div
            className={`rounded-2xl border px-5 py-3 text-right shadow-sm ${
              isPositive
                ? "border-orange-300 bg-gradient-to-br from-orange-500 to-amber-500 text-white"
                : "border-red-300 bg-red-50 text-red-700"
            }`}
          >
            <p className="text-xs font-medium opacity-90">
              Net Profit / Unit
            </p>
            <p className="font-mono-num mt-0.5 text-2xl sm:text-3xl font-semibold">
              {formatCurrency(result.netProfit)}
            </p>
          </div>
        </div>
      </div>

      {/* Top 4 Key Ratios & Monthly Projection */}
      <div className="relative z-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="saas-inner-card saas-inner-card-featured p-5">
          <div className="relative z-10">
            <p className="text-xs font-medium text-orange-800">
              Net Profit Margin
            </p>
            <p className="font-mono-num mt-2 text-2xl font-semibold text-slate-900">
              {formatPercent(result.profitMargin)}
            </p>
            <p className="mt-1 text-[11px] text-slate-600">
              Of ₹{Number(sellingPrice).toFixed(0)} selling price
            </p>
          </div>
        </div>

        <div className="saas-inner-card p-5">
          <div className="relative z-10">
            <p className="text-xs font-medium text-slate-600">
              Return on Investment (ROI)
            </p>
            <p className="font-mono-num mt-2 text-2xl font-semibold text-orange-600">
              {formatPercent(result.roi)}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              On COGS + Packaging + Ads
            </p>
          </div>
        </div>

        <div className="saas-inner-card p-5">
          <div className="relative z-10">
            <p className="text-xs font-medium text-slate-600">
              Exact Break-Even Price
            </p>
            <p className="font-mono-num mt-2 text-2xl font-semibold text-slate-900">
              {formatCurrency(result.breakEvenPrice)}
            </p>
            <p className="mt-1 text-[11px] text-emerald-700 font-medium">
              Includes GST &amp; Referral %
            </p>
          </div>
        </div>

        <div className="saas-inner-card p-5">
          <div className="relative z-10">
            <p className="text-xs font-medium text-slate-600">
              Monthly Profit ({monthlyUnits} units)
            </p>
            <p
              className={`font-mono-num mt-2 text-2xl font-semibold ${
                monthlyNetProfit >= 0 ? "text-emerald-700" : "text-red-600"
              }`}
            >
              {formatCurrency(monthlyNetProfit)}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Payout: {formatCurrency(monthlyNetSettlement)}/mo
            </p>
          </div>
        </div>
      </div>

      {/* Visual Rupee Breakdown Bar */}
      {sellingPrice > 0 && (
        <div className="relative z-10 rounded-2xl border border-orange-200/80 bg-white/90 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-800">
              Where Every Rupee of {formatCurrency(sellingPrice)} Goes
            </span>
            <span className="text-slate-500">
              {result.category} • {result.fulfillmentMode?.replace("_", " ") || "Easy Ship"} ({result.shippingZone || "National"})
            </span>
          </div>

          <div className="h-3.5 w-full rounded-full bg-slate-100 overflow-hidden flex p-0.5 gap-0.5">
            {cogsPct > 0 && (
              <div
                style={{ width: `${cogsPct}%` }}
                className="h-full bg-slate-700 first:rounded-l-full transition-all duration-500"
                title={`COGS & Ops: ${cogsPct.toFixed(1)}%`}
              />
            )}
            {feePct > 0 && (
              <div
                style={{ width: `${feePct}%` }}
                className="h-full bg-orange-500 transition-all duration-500"
                title={`Amazon Fees: ${feePct.toFixed(1)}%`}
              />
            )}
            {gstPct > 0 && (
              <div
                style={{ width: `${gstPct}%` }}
                className="h-full bg-amber-400 transition-all duration-500"
                title={`Product GST: ${gstPct.toFixed(1)}%`}
              />
            )}
            {profitPct > 0 && (
              <div
                style={{ width: `${profitPct}%` }}
                className="h-full bg-emerald-500 last:rounded-r-full transition-all duration-500"
                title={`Net Profit: ${profitPct.toFixed(1)}%`}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600 pt-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
              <span>COGS + Ops ({cogsPct.toFixed(1)}%)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
              <span>Amazon Fees ({feePct.toFixed(1)}%)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span>Product GST ({gstPct.toFixed(1)}%)</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span>Net Profit ({profitPct.toFixed(1)}%)</span>
            </span>
          </div>
        </div>
      )}

      {/* Fee Breakdown Grid */}
      <div className="relative z-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((row) => (
          <div
            key={row.label}
            className={`rounded-2xl border p-4 transition ${
              row.highlight
                ? "border-orange-300 bg-orange-100/70"
                : "border-orange-200/70 bg-white/85"
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-normal text-slate-600">{row.label}</p>
              <CheckCircleIcon className="w-4 h-4 text-orange-500" />
            </div>
            <p className="font-mono-num mt-2 text-lg font-semibold text-slate-900">
              {row.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

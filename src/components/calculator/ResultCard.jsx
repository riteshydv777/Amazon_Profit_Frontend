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
    ...(result.grossMarginPct !== undefined
      ? [
          {
            label: "Gross Margin %",
            value: formatPercent(result.grossMarginPct),
          },
          {
            label: "Contribution Margin / Unit",
            value: `${formatCurrency(result.contributionMargin)} (${formatPercent(result.contributionMarginPct)})`,
          },
          {
            label: "Break-Even Units (Fixed Overhead)",
            value:
              result.breakEvenUnits < 0
                ? "Unviable at current cost"
                : result.breakEvenUnits === 0
                ? "0 (No fixed cost entered)"
                : `${result.breakEvenUnits} units`,
          },
        ]
      : []),
  ];

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-[0_12px_40px_rgba(15,23,42,0.06)] space-y-6 report-rise">
      {/* Executive Dark-Slate Header & Top Payout Badges */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-5 sm:p-6 text-white ring-1 ring-white/10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-orange-500/15 blur-2xl" />
        <div className="relative flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25">
            <ChartBarIcon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-orange-300">
              Profitability &amp; Settlement Snapshot
            </p>
            <h3 className="mt-0.5 text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Detailed Unit Economics Breakdown
            </h3>
          </div>
        </div>

        <div className="relative flex flex-wrap items-center gap-3">
          <div className="rounded-2xl bg-white/[0.06] px-5 py-3 text-right ring-1 ring-white/10">
            <p className="text-[11px] font-medium text-slate-400">
              Bank Settlement / Unit
            </p>
            <p className="font-mono-num mt-0.5 text-xl sm:text-2xl font-extrabold tabular-nums text-white">
              {formatCurrency(result.netSettlement)}
            </p>
          </div>

          <div
            className={`rounded-2xl px-5 py-3 text-right shadow-lg ${
              isPositive
                ? "bg-gradient-to-br from-emerald-500 to-teal-500 text-slate-950 shadow-emerald-500/20"
                : "bg-rose-500 text-white shadow-rose-500/20"
            }`}
          >
            <p className="text-[11px] font-bold uppercase tracking-wider opacity-85">
              Net Profit / Unit
            </p>
            <p className="font-mono-num mt-0.5 text-2xl sm:text-3xl font-black tabular-nums">
              {formatCurrency(result.netProfit)}
            </p>
          </div>
        </div>
      </div>

      {/* Top 4 Key Ratios & Monthly Projection */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <span className="absolute inset-x-0 top-0 h-1 bg-orange-500" />
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Net Profit Margin
          </p>
          <p className="font-mono-num mt-2 text-2xl font-black tabular-nums text-slate-900">
            {formatPercent(result.profitMargin)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Of ₹{Number(sellingPrice).toFixed(0)} selling price
          </p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <span className="absolute inset-x-0 top-0 h-1 bg-amber-500" />
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Return on Investment (ROI)
          </p>
          <p className="font-mono-num mt-2 text-2xl font-black tabular-nums text-orange-600">
            {formatPercent(result.roi)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            On COGS + Packaging + Ads
          </p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <span className="absolute inset-x-0 top-0 h-1 bg-slate-800" />
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Exact Break-Even Price
          </p>
          <p className="font-mono-num mt-2 text-2xl font-black tabular-nums text-slate-900">
            {formatCurrency(result.breakEvenPrice)}
          </p>
          <p className="mt-1 text-[11px] text-emerald-700 font-semibold">
            Includes GST &amp; Referral %
          </p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <span className={`absolute inset-x-0 top-0 h-1 ${monthlyNetProfit >= 0 ? "bg-emerald-500" : "bg-rose-500"}`} />
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Monthly Profit ({monthlyUnits} units)
          </p>
          <p
            className={`font-mono-num mt-2 text-2xl font-black tabular-nums ${
              monthlyNetProfit >= 0 ? "text-emerald-700" : "text-rose-600"
            }`}
          >
            {formatCurrency(monthlyNetProfit)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Payout: {formatCurrency(monthlyNetSettlement)}/mo
          </p>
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
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((row) => (
          <div
            key={row.label}
            className={`rounded-2xl border p-4 transition ${
              row.highlight
                ? "border-slate-900 bg-slate-950 text-white shadow-md"
                : "border-slate-200/80 bg-slate-50/70 hover:bg-white hover:border-orange-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <p className={`text-xs font-medium ${row.highlight ? "text-slate-300" : "text-slate-600"}`}>
                {row.label}
              </p>
              <CheckCircleIcon className={`w-4 h-4 ${row.highlight ? "text-orange-400" : "text-orange-500"}`} />
            </div>
            <p className={`font-mono-num mt-2 text-lg font-extrabold tabular-nums ${row.highlight ? "text-orange-300" : "text-slate-900"}`}>
              {row.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

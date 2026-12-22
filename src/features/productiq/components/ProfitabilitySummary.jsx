import { formatMoney } from "../utils/productIqHelpers";

export default function ProfitabilitySummary({ profitability, marketplace = "AMAZON_IN" }) {
  if (!profitability) {
    return null;
  }

  if (!profitability.available) {
    return (
      <div className="rounded-3xl border border-amber-200 bg-amber-50/90 p-6 text-xs text-amber-900">
        <p className="font-bold text-sm">Profitability Calculation Pending</p>
        <p className="mt-1">{profitability.message}</p>
      </div>
    );
  }

  const positive = Number(profitability.netProfit || 0) > 0;

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.04)] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold tracking-tight text-slate-900">
              Profitability Analysis (Synced with Profit Calculator)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Engine: {profitability.sourceEngine} • Supplier: {profitability.supplierUsedName} •{" "}
              Rule: {profitability.mappedCalculatorCategory} ({profitability.fulfillmentMode} /{" "}
              {profitability.shippingZone})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
              Margin: {profitability.profitMarginPct}%
            </span>
            <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-amber-300">
              ROI: {profitability.roiPct}%
            </span>
          </div>
        </div>

        {/* Hero KPI Strip */}
        <div className="grid gap-3 sm:grid-cols-4 text-xs">
          <Metric label="Selling Price" val={formatMoney(profitability.sellingPrice, marketplace)} />
          <Metric label="Landed Product Cost" val={formatMoney(profitability.landedProductCost, marketplace)} />
          <Metric label="Total Amazon Fees" val={formatMoney(profitability.totalAmazonFees, marketplace)} />
          <Metric
            label="Est. Net Profit / Unit"
            val={formatMoney(profitability.netProfit, marketplace)}
            dark
            highlight={positive ? "text-emerald-400" : "text-rose-400"}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 text-xs">
          <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 space-y-2">
            <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider pb-1 border-b border-slate-200/70">
              Amazon Fee &amp; Tax Breakdown
            </h4>
            <Row k={`Taxable Value (excl. ${profitability.productGstPct}% Product GST)`} v={formatMoney(profitability.taxableValue, marketplace)} />
            <Row k="Product GST" v={formatMoney(profitability.productGstAmount, marketplace)} />
            <Row k={`Referral Commission (${profitability.commissionPct}%)`} v={formatMoney(profitability.commissionAmount, marketplace)} />
            <Row k="Closing Fee" v={formatMoney(profitability.closingFee, marketplace)} />
            <Row k="Shipping Fee" v={formatMoney(profitability.shippingFee, marketplace)} />
            <Row k={`GST on Fees (${profitability.gstOnFeesPct}%)`} v={formatMoney(profitability.gstOnFeesAmount, marketplace)} />
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 space-y-2">
            <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider pb-1 border-b border-slate-200/70">
              Cost &amp; Monthly Projection
            </h4>
            <Row k="Supplier Unit Cost" v={formatMoney(profitability.supplierProductCost, marketplace)} />
            <Row k="Inbound Shipping" v={formatMoney(profitability.inboundShippingCost, marketplace)} />
            <Row k="Packaging Cost" v={formatMoney(profitability.packagingCost, marketplace)} />
            <Row k="PPC / Ads Cost" v={formatMoney(profitability.adsCost, marketplace)} />
            <Row k="Break-Even Selling Price" v={formatMoney(profitability.breakEvenPrice, marketplace)} />
            <Row
              k={`Monthly Net Profit (${profitability.monthlyUnits} units)`}
              v={formatMoney(profitability.monthlyNetProfit, marketplace)}
              bold
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, val, highlight = "text-slate-900", dark = false }) {
  return (
    <div className={`rounded-2xl p-4 ${dark ? "bg-slate-950 text-white ring-1 ring-white/10" : "border border-slate-200/80 bg-slate-50/70"}`}>
      <p className={`text-[11px] font-medium ${dark ? "text-slate-400" : "text-slate-500"}`}>{label}</p>
      <p className={`mt-1 text-xl font-black tabular-nums ${highlight}`}>{val}</p>
    </div>
  );
}

function Row({ k, v, bold = false }) {
  return (
    <div className={`flex justify-between tabular-nums ${bold ? "font-extrabold text-slate-900 pt-2 border-t border-slate-200" : "text-slate-700"}`}>
      <span>{k}</span>
      <span className="font-semibold">{v}</span>
    </div>
  );
}

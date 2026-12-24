import { formatMoney } from "../utils/productIqHelpers";

export default function ProfitabilitySummary({ profitability, pricingIntelligence, marketplace = "AMAZON_IN" }) {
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
      <div className="glass-panel p-6 space-y-5">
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
            <span className="rounded-full bg-orange-100/90 px-3 py-1 text-xs font-bold text-orange-800 ring-1 ring-orange-200">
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
            accent
            highlight={positive ? "text-emerald-700" : "text-rose-700"}
          />
        </div>

        {pricingIntelligence && (
          <div className="rounded-2xl border border-orange-200 bg-gradient-to-r from-orange-50/70 to-amber-50/40 p-4 text-xs space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-slate-900">
                Pricing Strategy &amp; Recommended Range ({pricingIntelligence.positioningStrategy})
              </span>
              {pricingIntelligence.recommendedPriceMin != null && (
                <span className="rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-0.5 font-bold text-white tabular-nums shadow-xs">
                  Recommended: {formatMoney(pricingIntelligence.recommendedPriceMin, marketplace)} – {formatMoney(pricingIntelligence.recommendedPriceMax, marketplace)}
                </span>
              )}
            </div>
            <p className="text-slate-700">{pricingIntelligence.summary}</p>
            {pricingIntelligence.recommendedPriceReason && (
              <p className="text-[11px] text-slate-600">{pricingIntelligence.recommendedPriceReason}</p>
            )}
            {pricingIntelligence.pricingRisks?.length > 0 && (
              <p className="text-[11px] font-semibold text-rose-700">
                Pricing Risks: {pricingIntelligence.pricingRisks.join(" • ")}
              </p>
            )}
          </div>
        )}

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

function Metric({ label, val, highlight = "text-slate-900", accent = false }) {
  return (
    <div
      className={`rounded-2xl p-4 ${
        accent
          ? "border border-emerald-200/80 bg-gradient-to-br from-emerald-50/80 to-white shadow-xs"
          : "glass-pill"
      }`}
    >
      <p className="text-[11px] font-medium text-slate-500">{label}</p>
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

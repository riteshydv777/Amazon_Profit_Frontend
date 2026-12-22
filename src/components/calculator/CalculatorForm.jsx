import CategorySelect from "./CategorySelect";
import FeeInputs from "./FeeInputs";
import { CalculatorIcon, SparklesIcon, ArrowRightIcon } from "../Icons";

export default function CalculatorForm({
  categories,
  category,
  onCategoryChange,
  fulfillmentModes = [],
  fulfillmentMode,
  onFulfillmentModeChange,
  shippingZones = [],
  shippingZone,
  onShippingZoneChange,
  feeValues,
  onFeeChange,
  sellingPrice,
  onSellingPriceChange,
  cogs,
  onCogsChange,
  shippingWeight,
  onShippingWeightChange,
  packagingCost,
  onPackagingCostChange,
  adsCost,
  onAdsCostChange,
  monthlyUnits,
  onMonthlyUnitsChange,
  onSubmit,
  isLoading,
  isFeesLoading,
  error,
  validationError,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-[0_12px_40px_rgba(15,23,42,0.05)] space-y-7"
    >
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25">
            <CalculatorIcon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
              Unit Economics Simulator
            </p>
            <h2 className="mt-0.5 text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
              Estimate your Amazon seller profitability
            </h2>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3.5 py-1.5 text-xs font-semibold text-orange-800 ring-1 ring-orange-200/80">
          <SparklesIcon className="w-4 h-4 text-orange-500" />
          <span>Marketplace: Amazon India (INR)</span>
        </div>
      </div>

      <div className="relative z-10 grid gap-7 lg:grid-cols-[1.12fr_0.88fr]">
        {/* Left: Core Product & Seller Inputs */}
        <div className="space-y-5">
          <CategorySelect
            value={category}
            onChange={onCategoryChange}
            categories={categories}
            isLoading={isFeesLoading}
          />

          {/* Fulfillment Channel & Shipping Zone Pills */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Fulfillment Mode
              </label>
              <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-orange-200/90 bg-white p-1 shadow-2xs">
                {fulfillmentModes.map((m) => {
                  const active = fulfillmentMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onFulfillmentModeChange(m.id)}
                      className={`rounded-xl py-2 px-2 text-xs font-semibold transition ${
                        active
                          ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-xs"
                          : "text-slate-600 hover:bg-orange-50 hover:text-orange-700"
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Shipping Zone
              </label>
              <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-orange-200/90 bg-white p-1 shadow-2xs">
                {shippingZones.map((z) => {
                  const active = shippingZone === z.id;
                  return (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => onShippingZoneChange(z.id)}
                      className={`rounded-xl py-2 px-2 text-xs font-semibold transition ${
                        active
                          ? "bg-slate-900 text-white shadow-xs"
                          : "text-slate-600 hover:bg-orange-50 hover:text-orange-700"
                      }`}
                    >
                      {z.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Selling Price, COGS, Weight */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Selling Price (₹)
              </label>
              <div className="flex items-center rounded-2xl border border-orange-200/90 bg-white shadow-2xs focus-within:border-orange-500 focus-within:ring-4 focus-within:ring-orange-500/15 transition overflow-hidden">
                <span className="flex items-center justify-center px-3 text-sm font-bold text-orange-600 bg-orange-50/70 border-r border-orange-100 py-3 select-none">
                  ₹
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={sellingPrice}
                  onChange={(event) => onSellingPriceChange(event.target.value)}
                  placeholder="999"
                  className="w-full bg-transparent px-3 py-3 text-sm font-semibold text-slate-900 outline-none placeholder:text-slate-300"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Product COGS (₹)
              </label>
              <div className="flex items-center rounded-2xl border border-orange-200/90 bg-white shadow-2xs focus-within:border-orange-500 focus-within:ring-4 focus-within:ring-orange-500/15 transition overflow-hidden">
                <span className="flex items-center justify-center px-3 text-sm font-bold text-slate-500 bg-slate-50 border-r border-slate-200 py-3 select-none">
                  ₹
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={cogs}
                  onChange={(event) => onCogsChange(event.target.value)}
                  placeholder="350"
                  className="w-full bg-transparent px-3 py-3 text-sm font-semibold text-slate-900 outline-none placeholder:text-slate-300"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Weight (Grams)
              </label>
              <div className="flex items-center rounded-2xl border border-orange-200/90 bg-white shadow-2xs focus-within:border-orange-500 focus-within:ring-4 focus-within:ring-orange-500/15 transition overflow-hidden">
                <input
                  type="number"
                  step="1"
                  min="1"
                  value={shippingWeight}
                  onChange={(event) => onShippingWeightChange(event.target.value)}
                  placeholder="500"
                  className="w-full bg-transparent px-3 py-3 text-sm font-semibold text-slate-900 outline-none placeholder:text-slate-300"
                />
                <span className="flex items-center justify-center px-3 text-xs font-bold text-slate-500 bg-slate-50 border-l border-slate-200 py-3 select-none">
                  g
                </span>
              </div>
            </div>
          </div>

          {/* Packaging, Ads & Monthly Volume */}
          <div className="rounded-2xl border border-orange-200/70 bg-orange-50/40 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">
                Seller Operational Costs &amp; Monthly Volume
              </span>
              <span className="text-[11px] font-medium text-orange-700">
                Included in Net Margin &amp; Break-Even
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-medium text-slate-600">
                  Packaging / Label (₹)
                </label>
                <div className="flex items-center rounded-xl border border-orange-200/80 bg-white overflow-hidden">
                  <span className="px-2.5 text-xs font-bold text-slate-500 bg-slate-50 border-r border-slate-200 py-2">
                    ₹
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={packagingCost}
                    onChange={(e) => onPackagingCostChange(e.target.value)}
                    placeholder="15"
                    className="w-full bg-transparent px-2.5 py-2 text-xs font-semibold text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-medium text-slate-600">
                  Ads / PPC Spend (₹/unit)
                </label>
                <div className="flex items-center rounded-xl border border-orange-200/80 bg-white overflow-hidden">
                  <span className="px-2.5 text-xs font-bold text-slate-500 bg-slate-50 border-r border-slate-200 py-2">
                    ₹
                  </span>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={adsCost}
                    onChange={(e) => onAdsCostChange(e.target.value)}
                    placeholder="30"
                    className="w-full bg-transparent px-2.5 py-2 text-xs font-semibold text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-medium text-slate-600">
                  Monthly Target Orders
                </label>
                <div className="flex items-center rounded-xl border border-orange-200/80 bg-white overflow-hidden">
                  <input
                    type="number"
                    step="10"
                    min="1"
                    value={monthlyUnits}
                    onChange={(e) => onMonthlyUnitsChange(e.target.value)}
                    placeholder="100"
                    className="w-full bg-transparent px-2.5 py-2 text-xs font-semibold text-slate-900 outline-none"
                  />
                  <span className="px-2.5 text-[11px] font-semibold text-slate-500 bg-slate-50 border-l border-slate-200 py-2">
                    units
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Auto-filled Marketplace Fee Chamber */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-5 sm:p-6 text-white shadow-xl ring-1 ring-white/10 flex flex-col justify-between">
          <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-orange-500/15 blur-2xl" />
          <div className="relative">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div>
                <p className="text-sm font-extrabold tracking-tight text-white">
                  Auto-filled Marketplace Fees
                </p>
                <p className="text-[11px] font-medium text-slate-400 mt-0.5">
                  {category} • {fulfillmentMode?.replace("_", " ")} • {shippingZone}
                </p>
              </div>
              {isFeesLoading ? (
                <span className="rounded-full bg-orange-500/20 px-3 py-1 text-[11px] font-semibold text-orange-300 ring-1 ring-orange-400/30 animate-pulse">
                  Syncing…
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Live Slabs
                </span>
              )}
            </div>

            <div className="mt-5">
              <FeeInputs
                values={feeValues}
                onChange={onFeeChange}
                isLoading={isFeesLoading}
                dark
              />
            </div>
          </div>

          <div className="relative mt-5 rounded-2xl bg-white/[0.05] px-4 py-3 text-[11px] leading-relaxed text-slate-300 ring-1 ring-white/10">
            Slabs automatically update when category, weight, price tier, or shipping zone changes — and every fee remains manually editable.
          </div>
        </div>
      </div>

      {(validationError || error) && (
        <div className="relative z-10 rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm font-medium text-red-700">
          {validationError || error}
        </div>
      )}

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pt-2">
        <p className="text-xs font-normal text-slate-600">
          Calculates Net Bank Settlement, Exact GST-Inclusive Break-Even Price, and Monthly Profit Projections.
        </p>
        <button
          type="submit"
          disabled={isLoading || isFeesLoading}
          className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:from-orange-600 hover:to-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>{isLoading ? "Calculating Profit…" : "Calculate Net Profit"}</span>
          <ArrowRightIcon className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}

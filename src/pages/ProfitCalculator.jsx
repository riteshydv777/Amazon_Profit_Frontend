import { useEffect, useState } from "react";
import {
  calculateProfit,
  getDefaultFees,
  PRODUCT_CATEGORIES,
  FULFILLMENT_MODES,
  SHIPPING_ZONES,
} from "../api/profitCalculator";
import Navbar from "../components/Navbar";
import CalculatorForm from "../components/calculator/CalculatorForm";
import ResultCard from "../components/calculator/ResultCard";
import { ShieldCheckIcon, SparklesIcon } from "../components/Icons";

const initialFeeValues = {
  productGst: "",
  gstOnFees: "",
  commissionPercentage: "",
  closingFee: "",
  shippingFee: "",
};

const QUICK_PRESETS = [
  {
    label: "Apparel T-Shirt (₹799)",
    category: "Fashion",
    sellingPrice: "799",
    cogs: "260",
    shippingWeight: "350",
    packagingCost: "12",
    adsCost: "35",
    monthlyUnits: "250",
    fulfillmentMode: "EASY_SHIP",
    shippingZone: "NATIONAL",
  },
  {
    label: "TWS Earbuds (₹1,499)",
    category: "Electronics",
    sellingPrice: "1499",
    cogs: "620",
    shippingWeight: "250",
    packagingCost: "18",
    adsCost: "60",
    monthlyUnits: "300",
    fulfillmentMode: "FBA",
    shippingZone: "NATIONAL",
  },
  {
    label: "Home Organizer (₹999)",
    category: "Home & Kitchen",
    sellingPrice: "999",
    cogs: "340",
    shippingWeight: "850",
    packagingCost: "20",
    adsCost: "40",
    monthlyUnits: "150",
    fulfillmentMode: "EASY_SHIP",
    shippingZone: "REGIONAL",
  },
  {
    label: "Face Serum (₹599)",
    category: "Beauty",
    sellingPrice: "599",
    cogs: "145",
    shippingWeight: "200",
    packagingCost: "15",
    adsCost: "45",
    monthlyUnits: "400",
    fulfillmentMode: "FBA",
    shippingZone: "NATIONAL",
  },
];

export default function ProfitCalculator() {
  const [category, setCategory] = useState(PRODUCT_CATEGORIES[0]);
  const [fulfillmentMode, setFulfillmentMode] = useState("EASY_SHIP");
  const [shippingZone, setShippingZone] = useState("NATIONAL");
  const [feeValues, setFeeValues] = useState(initialFeeValues);
  const [sellingPrice, setSellingPrice] = useState("999");
  const [cogs, setCogs] = useState("350");
  const [shippingWeight, setShippingWeight] = useState("500");
  const [packagingCost, setPackagingCost] = useState("15");
  const [adsCost, setAdsCost] = useState("30");
  const [monthlyUnits, setMonthlyUnits] = useState("100");
  const [isFeesLoading, setIsFeesLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [validationError, setValidationError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    void fetchDefaultFees(
      category,
      shippingWeight || 500,
      sellingPrice || 500,
      shippingZone,
      fulfillmentMode
    );
  }, [category, shippingWeight, sellingPrice, shippingZone, fulfillmentMode]);

  async function fetchDefaultFees(
    selectedCategory,
    selectedWeight,
    selectedPrice,
    selectedZone,
    selectedMode
  ) {
    setIsFeesLoading(true);
    setError("");

    try {
      const data = await getDefaultFees(
        selectedCategory,
        Number(selectedWeight) || 500,
        Number(selectedPrice) || 500,
        selectedZone,
        selectedMode
      );
      setFeeValues({
        productGst: data.productGst ?? "",
        gstOnFees: data.gstOnFees ?? "",
        commissionPercentage: data.commissionPercentage ?? "",
        closingFee: data.closingFee ?? "",
        shippingFee: data.shippingFee ?? "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load marketplace fees right now."
      );
    } finally {
      setIsFeesLoading(false);
    }
  }

  function handleApplyPreset(preset) {
    setCategory(preset.category);
    setSellingPrice(preset.sellingPrice);
    setCogs(preset.cogs);
    setShippingWeight(preset.shippingWeight);
    setPackagingCost(preset.packagingCost);
    setAdsCost(preset.adsCost);
    setMonthlyUnits(preset.monthlyUnits);
    setFulfillmentMode(preset.fulfillmentMode);
    setShippingZone(preset.shippingZone);
    setValidationError("");
  }

  function handleFeeChange(key, value) {
    setFeeValues((prev) => ({ ...prev, [key]: value }));
  }

  function validateInputs() {
    if (!category) {
      return "Please select a product category.";
    }

    if (!sellingPrice || Number(sellingPrice) <= 0) {
      return "Selling price is required and must be greater than zero.";
    }

    if (!cogs || Number(cogs) <= 0) {
      return "Cost of goods is required and must be greater than zero.";
    }

    if (!shippingWeight || Number(shippingWeight) <= 0) {
      return "Shipping weight is required and must be greater than zero.";
    }

    if (feeValues.productGst === "" || feeValues.productGst === null) {
      return "Product GST is required.";
    }

    if (feeValues.gstOnFees === "" || feeValues.gstOnFees === null) {
      return "GST on Fees is required.";
    }

    if (
      feeValues.commissionPercentage === "" ||
      feeValues.commissionPercentage === null
    ) {
      return "Commission percentage is required.";
    }

    if (feeValues.closingFee === "" || feeValues.closingFee === null) {
      return "Closing fee is required.";
    }

    if (feeValues.shippingFee === "" || feeValues.shippingFee === null) {
      return "Shipping fee is required.";
    }

    return "";
  }

  async function handleSubmit(event) {
    if (event) event.preventDefault();
    setValidationError("");
    setError("");

    const validationMessage = validateInputs();
    if (validationMessage) {
      setValidationError(validationMessage);
      return;
    }

    setIsLoading(true);

    try {
      const payload = {
        category,
        fulfillmentMode,
        shippingZone,
        sellingPrice: Number(sellingPrice),
        cogs: Number(cogs),
        shippingWeight: Number(shippingWeight),
        packagingCost: Number(packagingCost) || 0,
        adsCost: Number(adsCost) || 0,
        monthlyUnits: Number(monthlyUnits) || 100,
        productGst: Number(feeValues.productGst),
        gstOnFees: Number(feeValues.gstOnFees),
        commissionPercentage: Number(feeValues.commissionPercentage),
        closingFee: Number(feeValues.closingFee),
        shippingFee: Number(feeValues.shippingFee),
      };

      const data = await calculateProfit(payload);
      setResult({
        ...data,
        sellingPrice: Number(sellingPrice),
        cogs: Number(cogs),
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Calculation failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_rgba(251,146,60,0.10),_transparent_45%),linear-gradient(to_bottom_right,_#FAF8F5,_#F6F3ED)] text-slate-900">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-7 px-4 py-8 sm:px-6 lg:px-8">
        {/* Executive Dark-Slate Hero Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-7 sm:p-9 text-white shadow-[0_20px_50px_rgba(15,23,42,0.18)] ring-1 ring-white/10">
          <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-orange-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -left-12 -bottom-12 h-40 w-40 rounded-full bg-amber-500/10 blur-3xl" />

          <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-orange-500/15 px-3.5 py-1 text-xs font-semibold text-orange-300 ring-1 ring-orange-400/30">
                <SparklesIcon className="w-3.5 h-3.5 text-orange-400" />
                Ecom Analytics • Live Fee Simulator
              </span>
              <h1 className="mt-3.5 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
                Amazon Profit &amp; Fee Calculator
              </h1>
              <p className="mt-2.5 text-sm sm:text-base font-normal text-slate-300 leading-relaxed">
                Simulate referral commissions, closing fee slabs, weight-based Easy Ship / FBA shipping rates, 18% GST, packaging, PPC ads, and exact break-even pricing.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-2xl bg-white/[0.06] px-4 py-3 text-xs font-semibold text-emerald-300 ring-1 ring-white/10 backdrop-blur">
              <ShieldCheckIcon className="w-4 h-4 text-emerald-400" />
              <span>Synced with Amazon India Fee Slabs</span>
            </div>
          </div>

          {/* 1-Click Seller SKU Presets */}
          <div className="relative z-10 mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1.5">
              Quick Sample SKUs:
            </span>
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className="rounded-xl bg-white/[0.07] px-3 py-1.5 text-xs font-medium text-slate-200 ring-1 ring-white/10 hover:bg-orange-500 hover:text-white hover:ring-orange-400 transition"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <CalculatorForm
          categories={PRODUCT_CATEGORIES}
          category={category}
          onCategoryChange={setCategory}
          fulfillmentModes={FULFILLMENT_MODES}
          fulfillmentMode={fulfillmentMode}
          onFulfillmentModeChange={setFulfillmentMode}
          shippingZones={SHIPPING_ZONES}
          shippingZone={shippingZone}
          onShippingZoneChange={setShippingZone}
          feeValues={feeValues}
          onFeeChange={handleFeeChange}
          sellingPrice={sellingPrice}
          onSellingPriceChange={setSellingPrice}
          cogs={cogs}
          onCogsChange={setCogs}
          shippingWeight={shippingWeight}
          onShippingWeightChange={setShippingWeight}
          packagingCost={packagingCost}
          onPackagingCostChange={setPackagingCost}
          adsCost={adsCost}
          onAdsCostChange={setAdsCost}
          monthlyUnits={monthlyUnits}
          onMonthlyUnitsChange={setMonthlyUnits}
          onSubmit={handleSubmit}
          isLoading={isLoading}
          isFeesLoading={isFeesLoading}
          error={error}
          validationError={validationError}
        />

        {result && <ResultCard result={result} />}
      </main>
    </div>
  );
}

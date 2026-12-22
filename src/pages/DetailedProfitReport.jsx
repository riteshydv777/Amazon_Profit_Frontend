import { useMemo, useState } from "react";
import {
  ChartBarIcon,
  WalletFeeIcon,
  CubeSkuIcon,
  TruckIcon,
  ReturnBoxIcon,
  BankIcon,
  DownloadIcon,
  PrinterIcon,
  RefreshIcon,
  DocumentCsvIcon,
  SparklesIcon,
  TrendUpIcon,
  CheckCircleIcon,
} from "../components/Icons";

/* ==========================================================================
   FORMATTERS & HELPERS
   ========================================================================== */
const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const formatCompact = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return String(dateString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = date.toLocaleString("en-IN", { month: "short" });
  return `${day} ${month} ${date.getFullYear()}`;
};

const formatPct = (value, digits = 2) => `${(Number(value) || 0).toFixed(digits)}%`;
const safePct = (num, den) => (den ? (Number(num || 0) / Number(den)) * 100 : 0);
const clamp = (v, min = 0, max = 100) => Math.min(max, Math.max(min, v));

const skuDisplayName = (skuObj) => {
  const name = (skuObj?.productName || "").trim();
  return name && name.toUpperCase() !== "N/A" ? name : skuObj?.sku || "Unknown SKU";
};

const STATUS_BADGE_MAP = {
  Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Returned: "bg-rose-50 text-rose-700 border-rose-200",
  RTO: "bg-amber-50 text-amber-700 border-amber-200",
  Claimed: "bg-blue-50 text-blue-700 border-blue-200",
  Cancelled: "bg-slate-100 text-slate-600 border-slate-200",
};

const TABS = [
  { id: "overview", label: "P&L & Overview", icon: ChartBarIcon },
  { id: "sku", label: "SKU Wise Details", icon: CubeSkuIcon },
  { id: "orders", label: "Order Reconciliation", icon: TruckIcon },
  { id: "states", label: "State Breakdown", icon: SparklesIcon },
  { id: "bank", label: "Overheads & Transfers", icon: BankIcon },
];

/* ==========================================================================
   COPY BUTTON HELPER
   ========================================================================== */
function CopyButton({ text, label }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e) => {
    e.stopPropagation();
    if (!text) return;
    navigator.clipboard?.writeText(String(text));
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={`Copy ${label || text}`}
      className="inline-flex items-center justify-center w-5 h-5 rounded text-slate-400 hover:text-orange-600 hover:bg-orange-50 transition-colors"
    >
      {copied ? (
        <span className="text-[10px] font-bold text-emerald-600">✓</span>
      ) : (
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
          <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
        </svg>
      )}
    </button>
  );
}

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */
export default function DetailedProfitReport({
  reportData,
  downloadReport,
  onStartOver,
  orderFileName,
  settlementFileName,
}) {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedSkuModal, setSelectedSkuModal] = useState(null);
  const [selectedOrderModal, setSelectedOrderModal] = useState(null);
  const [showOtherChargesModal, setShowOtherChargesModal] = useState(false);
  const [showPurchaseCostModal, setShowPurchaseCostModal] = useState(false);

  if (!reportData) {
    return (
      <div className="saas-warm-panel text-center py-12 px-6">
        <p className="relative z-10 text-slate-800 font-semibold text-lg">
          No report data available
        </p>
        <button
          onClick={onStartOver}
          className="relative z-10 mt-4 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white px-6 py-2.5 font-medium hover:from-orange-600 hover:to-amber-600"
        >
          Start Over
        </button>
      </div>
    );
  }

  // Extract EcomWay P&L metrics with safe fallbacks
  const sales = Number(reportData.totalSales) || 0;
  const totalOrderSettlements =
    reportData.totalOrderSettlements !== undefined && reportData.totalOrderSettlements !== null
      ? Number(reportData.totalOrderSettlements)
      : Number(reportData.netSettlement || 0) + Number(reportData.otherCharges || 0);

  const refundsAndFees =
    reportData.refundsAndFees !== undefined && reportData.refundsAndFees !== null
      ? Number(reportData.refundsAndFees)
      : sales - totalOrderSettlements;

  const refundsAndFeesPct =
    reportData.refundsAndFeesPercent !== undefined && reportData.refundsAndFeesPercent !== null
      ? Number(reportData.refundsAndFeesPercent)
      : safePct(refundsAndFees, sales);

  const orderSettlementsPct =
    reportData.orderSettlementsPercent !== undefined && reportData.orderSettlementsPercent !== null
      ? Number(reportData.orderSettlementsPercent)
      : safePct(totalOrderSettlements, sales);

  const otherCharges = Number(reportData.otherCharges) || 0;
  const cogs = Number(reportData.purchaseCost) || 0;
  const profit = Number(reportData.profit) || 0;
  const margin = Number(reportData.profitMargin) || safePct(profit, sales);
  const roi =
    reportData.roiPercentage !== undefined && reportData.roiPercentage !== null
      ? Number(reportData.roiPercentage)
      : safePct(profit, cogs);

  const skuList = reportData.skuWiseDetails || [];
  const orderList = reportData.orderReconciliations || [];
  const multiOrders = reportData.multiOrders || [];
  const stateBreakdowns = reportData.skuStateBreakdowns || [];
  const bankTransfers = reportData.bankTransfers || [];

  const totalOrders =
    Number(reportData.orderDetails?.totalOrders) ||
    orderList.length ||
    skuList.reduce((acc, s) => acc + (Number(s.unitsSold) || 0), 0) ||
    1;

  const tabBadges = {
    sku: skuList.length,
    orders: orderList.length,
    states: stateBreakdowns.length,
    bank: bankTransfers.length,
  };

  return (
    <div className="report-root space-y-6 max-w-7xl mx-auto pb-12">
      {/* ① COMPACT REPORT HEADER */}
      <ReportHeader
        reportData={reportData}
        orderFileName={orderFileName}
        settlementFileName={settlementFileName}
        downloadReport={downloadReport}
        onStartOver={onStartOver}
        skuList={skuList}
        orderList={orderList}
      />

      {/* ② 5-CARD EXECUTIVE KPI STRIP */}
      <KpiStrip
        sales={sales}
        refundsAndFees={refundsAndFees}
        totalOrderSettlements={totalOrderSettlements}
        otherCharges={otherCharges}
        cogs={cogs}
        profit={profit}
        margin={margin}
        roi={roi}
        totalOrders={totalOrders}
      />

      {/* ③ STICKY SECTION NAVIGATION TABS */}
      <SectionTabs
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        badges={tabBadges}
      />

      {/* ④ TAB CONTENT */}
      {activeTab === "overview" && (
        <OverviewSection
          reportData={reportData}
          sales={sales}
          refundsAndFees={refundsAndFees}
          refundsAndFeesPct={refundsAndFeesPct}
          totalOrderSettlements={totalOrderSettlements}
          orderSettlementsPct={orderSettlementsPct}
          otherCharges={otherCharges}
          cogs={cogs}
          profit={profit}
          margin={margin}
          roi={roi}
          totalOrders={totalOrders}
          onOpenOtherCharges={() => setShowOtherChargesModal(true)}
          onOpenPurchaseCost={() => setShowPurchaseCostModal(true)}
          onJumpTab={setActiveTab}
        />
      )}

      {activeTab === "sku" && (
        <SkuProfitabilitySection
          skuList={skuList}
          onSelectSku={setSelectedSkuModal}
        />
      )}

      {activeTab === "orders" && (
        <OrderReconciliationSection
          orderList={orderList}
          multiOrders={multiOrders}
          orderDetails={reportData.orderDetails}
          onSelectOrder={setSelectedOrderModal}
        />
      )}

      {activeTab === "states" && (
        <StateBreakdownSection stateBreakdowns={stateBreakdowns} />
      )}

      {activeTab === "bank" && (
        <OverheadsAndTransfersSection
          otherCharges={otherCharges}
          breakdown={reportData.otherChargesBreakdown}
          bankTransfers={bankTransfers}
        />
      )}

      {/* ================= MODALS ================= */}
      {selectedSkuModal && (
        <SkuDetailModal
          sku={selectedSkuModal}
          onClose={() => setSelectedSkuModal(null)}
        />
      )}

      {selectedOrderModal && (
        <OrderDetailModal
          order={selectedOrderModal}
          onClose={() => setSelectedOrderModal(null)}
        />
      )}

      {showOtherChargesModal && (
        <OtherChargesModal
          otherCharges={otherCharges}
          breakdown={reportData.otherChargesBreakdown}
          onClose={() => setShowOtherChargesModal(false)}
        />
      )}

      {showPurchaseCostModal && (
        <PurchaseCostModal
          cogs={cogs}
          skuList={skuList}
          onClose={() => setShowPurchaseCostModal(false)}
        />
      )}
    </div>
  );
}

/* ==========================================================================
   ① COMPACT REPORT HEADER
   ========================================================================== */
function ReportHeader({
  reportData,
  orderFileName,
  settlementFileName,
  downloadReport,
  onStartOver,
  skuList,
}) {
  const handleExportSkuCsv = () => {
    if (!skuList?.length) return;
    const headers = [
      "SKU",
      "ASIN",
      "Product Name",
      "Units Sold",
      "Delivered Units",
      "Returned Units",
      "RTO Units",
      "Claimed Units",
      "Cancelled Units",
      "Return %",
      "Gross Sales (INR)",
      "Net Settlement (INR)",
      "Unit Cost (INR)",
      "Total Purchase Cost (INR)",
      "Net Profit (INR)",
      "ROI %",
      "Margin %",
    ];
    const rows = skuList.map((s) => [
      `"${(s.sku || "").replace(/"/g, '""')}"`,
      `"${(s.asin || "N/A").replace(/"/g, '""')}"`,
      `"${skuDisplayName(s).replace(/"/g, '""')}"`,
      s.unitsSold || 0,
      s.deliveredUnits || 0,
      s.returnedUnits || 0,
      s.rtoUnits || 0,
      s.claimedUnits || 0,
      s.cancelledUnits || 0,
      (Number(s.returnPercentage) || 0).toFixed(1),
      (Number(s.grossSales) || 0).toFixed(2),
      (Number(s.settlement) || 0).toFixed(2),
      (Number(s.costPrice) || 0).toFixed(2),
      (Number(s.totalPurchaseCost) || 0).toFixed(2),
      (Number(s.totalProfit) || 0).toFixed(2),
      (Number(s.roiPercentage) || 0).toFixed(1),
      (Number(s.marginPercentage) || 0).toFixed(1),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `amazon-sku-profit-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 sm:p-7 text-white shadow-[0_20px_50px_rgba(15,23,42,0.18)] ring-1 ring-white/10">
      <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-orange-500/20 blur-3xl" />
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-orange-500/15 text-orange-300 ring-1 ring-orange-400/30">
              <SparklesIcon className="w-3.5 h-3.5 text-orange-400" />
              Reconciled Profit &amp; Loss Audit
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/[0.06] text-slate-200 ring-1 ring-white/10">
              Period: <strong className="text-white">{formatDate(reportData.dateFrom)}</strong> —{" "}
              <strong className="text-white">{formatDate(reportData.dateTo)}</strong>
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
            Amazon Seller Profit &amp; Settlement Analysis
          </h1>

          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.05] ring-1 ring-white/10">
              <DocumentCsvIcon className="w-3.5 h-3.5 text-orange-400" />
              Orders: <strong className="text-white">{orderFileName || "Orders Sheet"}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.05] ring-1 ring-white/10">
              <DocumentCsvIcon className="w-3.5 h-3.5 text-amber-400" />
              Payments: <strong className="text-white">{settlementFileName || "Settlement Sheet"}</strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {downloadReport && (
            <button
              onClick={downloadReport}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25 hover:from-orange-600 hover:to-amber-600 transition-all cursor-pointer"
            >
              <DownloadIcon className="w-3.5 h-3.5" />
              Export PDF
            </button>
          )}
          <button
            onClick={handleExportSkuCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/[0.08] text-white ring-1 ring-white/15 hover:bg-white/15 transition-all cursor-pointer"
          >
            <DocumentCsvIcon className="w-3.5 h-3.5 text-orange-400" />
            Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/[0.08] text-white ring-1 ring-white/15 hover:bg-white/15 transition-all cursor-pointer"
          >
            <PrinterIcon className="w-3.5 h-3.5 text-slate-300" />
            Print
          </button>
          <button
            onClick={onStartOver}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-orange-500/15 text-orange-300 ring-1 ring-orange-400/30 hover:bg-orange-500 hover:text-white transition-all cursor-pointer"
          >
            <RefreshIcon className="w-3.5 h-3.5" />
            New Analysis
          </button>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   ② 5-CARD EXECUTIVE KPI STRIP
   ========================================================================== */
function KpiStrip({
  sales,
  refundsAndFees,
  totalOrderSettlements,
  otherCharges,
  cogs,
  profit,
  margin,
  roi,
  totalOrders,
}) {
  const isProfit = profit >= 0;

  const cards = [
    {
      title: "Sales (Inc GST)",
      value: formatCurrency(sales),
      sub: `${totalOrders} Reconciled Orders`,
      badge: "100% Gross",
      tone: "orange",
      icon: ChartBarIcon,
    },
    {
      title: "Order Settlements",
      value: formatCurrency(totalOrderSettlements),
      sub: `Refunds & Fees: ${formatCompact(refundsAndFees)}`,
      badge: `${formatPct(safePct(totalOrderSettlements, sales), 1)} of Sales`,
      tone: "amber",
      icon: BankIcon,
    },
    {
      title: "Other Charges (PPC/FBA)",
      value: formatCurrency(otherCharges),
      sub: "Ads, Removal, Storage & Sub",
      badge: `${formatPct(safePct(otherCharges, sales), 1)} of Sales`,
      tone: "rose",
      icon: WalletFeeIcon,
    },
    {
      title: "Purchase Cost (COGS)",
      value: formatCurrency(cogs),
      sub: "On Net Delivered & Claimed",
      badge: `${formatPct(safePct(cogs, sales), 1)} of Sales`,
      tone: "slate",
      icon: CubeSkuIcon,
    },
    {
      title: isProfit ? "Net Profit (Exc GST)" : "Net Loss",
      value: formatCurrency(profit),
      sub: `Margin: ${formatPct(margin, 2)}`,
      badge: `ROI: ${formatPct(roi, 2)}`,
      tone: isProfit ? "emerald" : "red",
      icon: TrendUpIcon,
    },
  ];

  const toneStyles = {
    orange: "bg-white border-slate-200/90",
    amber: "bg-white border-slate-200/90",
    rose: "bg-white border-slate-200/90",
    slate: "bg-white border-slate-200/90",
    emerald: "bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border-slate-800 text-white ring-1 ring-white/10",
    red: "bg-gradient-to-br from-rose-950 via-slate-950 to-slate-950 border-rose-800 text-white ring-1 ring-rose-500/20",
  };

  const accentBar = {
    orange: "bg-orange-500",
    amber: "bg-amber-500",
    rose: "bg-rose-500",
    slate: "bg-slate-700",
    emerald: "bg-emerald-400",
    red: "bg-rose-400",
  };

  const badgeStyles = {
    orange: "bg-orange-50 text-orange-800 ring-1 ring-orange-200",
    amber: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
    rose: "bg-rose-50 text-rose-800 ring-1 ring-rose-200",
    slate: "bg-slate-100 text-slate-700",
    emerald: "bg-emerald-500/20 text-emerald-300 font-bold ring-1 ring-emerald-400/30",
    red: "bg-rose-500/20 text-rose-300 font-bold ring-1 ring-rose-400/30",
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
      {cards.map((c) => {
        const Icon = c.icon;
        const isDark = c.tone === "emerald" || c.tone === "red";
        return (
          <div
            key={c.title}
            className={`relative overflow-hidden rounded-2xl border p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${toneStyles[c.tone]}`}
          >
            <span className={`absolute inset-x-0 top-0 h-1 ${accentBar[c.tone]}`} />
            <div className="flex items-center justify-between gap-2 mb-2 pt-0.5">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? "text-slate-300" : "text-slate-500"}`}>
                {c.title}
              </span>
              <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${isDark ? "bg-white/10 text-emerald-300" : "bg-orange-500/10 text-orange-600"}`}>
                <Icon className="w-4 h-4" />
              </span>
            </div>
            <div className={`text-lg sm:text-xl font-black tabular-nums tracking-tight ${isDark ? (c.tone === "emerald" ? "text-emerald-400" : "text-rose-400") : "text-slate-900"}`}>
              {c.value}
            </div>
            <div className={`flex items-center justify-between gap-2 mt-2.5 pt-2 border-t ${isDark ? "border-white/10" : "border-slate-100"}`}>
              <span className={`text-[11px] font-medium truncate ${isDark ? "text-slate-300" : "text-slate-500"}`}>
                {c.sub}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${badgeStyles[c.tone]}`}>
                {c.badge}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ==========================================================================
   ③ STICKY SECTION TABS
   ========================================================================== */
function SectionTabs({ activeTab, setActiveTab, badges }) {
  return (
    <div className="sticky top-16 z-30 py-2">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md p-1.5 shadow-sm">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          const badge = badges[tab.id];
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                active
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-600 hover:bg-orange-50 hover:text-orange-700"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {badge !== undefined && badge > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                    active ? "bg-orange-500 text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ==========================================================================
   ④ SECTION 1 & 2: P&L ANALYSIS + WATERFALL + ORDER FULFILLMENT HEALTH
   ========================================================================== */
function OverviewSection({
  reportData,
  sales,
  refundsAndFees,
  refundsAndFeesPct,
  totalOrderSettlements,
  orderSettlementsPct,
  otherCharges,
  cogs,
  profit,
  margin,
  roi,
  totalOrders,
  onOpenOtherCharges,
  onOpenPurchaseCost,
  onJumpTab,
}) {
  const isProfit = profit >= 0;
  const od = reportData.orderDetails || {};
  const fd = reportData.fulfillmentDetails || {};

  // Benchmark message like EcomWay Screenshot 1
  const benchmarkText =
    roi >= 25
      ? "Strong ROI — you're beating most sellers"
      : roi > 0
      ? "Positive ROI — optimize PPC & returns to scale higher"
      : "Negative ROI — review high-return SKUs and ad spend";

  return (
    <div className="space-y-6">
      {/* ROW 1: THEECOMWAY P&L TABLE (LEFT) + INTERACTIVE WATERFALL & GAUGE (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: SECTION 1 - PROFIT AND LOSS ANALYSIS (Exact EcomWay Screenshot 1 Layout) */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-orange-200/80 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-orange-100 bg-gradient-to-r from-orange-50/70 via-amber-50/40 to-white flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-orange-600">
                Profit and Loss Analysis (Section 1)
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Click underlined metrics to inspect itemized breakdowns
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-100 text-orange-800">
              Reconciled P&amp;L
            </span>
          </div>

          <div className="divide-y divide-slate-100 px-6 py-2">
            {/* 1. Sales (Inc GST) */}
            <div className="py-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-800">
                  Sales (Inc GST)
                </span>
                <span
                  title="Total gross order value inclusive of GST across all orders"
                  className="w-4 h-4 rounded-full bg-orange-100 text-orange-700 text-[10px] font-bold inline-flex items-center justify-center cursor-help"
                >
                  ?
                </span>
              </div>
              <span className="text-sm sm:text-base font-bold text-slate-900 tabular-nums">
                {formatCurrency(sales)}
              </span>
            </div>

            {/* 2. Refunds, Cancellations, and Fees (Inc GST) */}
            <div className="py-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-800">
                  Refunds, Cancellations, and Fees (Inc GST)
                </span>
                <span
                  title="Difference between Gross Sales and Net Order Settlements (Amazon Referral, Closing, FBA/EasyShip fees, Refunds & Cancellations)"
                  className="w-4 h-4 rounded-full bg-orange-100 text-orange-700 text-[10px] font-bold inline-flex items-center justify-center cursor-help"
                >
                  ?
                </span>
              </div>
              <div className="text-right">
                <span className="text-sm sm:text-base font-bold text-rose-600 tabular-nums">
                  {formatCurrency(refundsAndFees)}
                </span>
                <span className="ml-1.5 text-xs font-semibold text-slate-500">
                  ({formatPct(refundsAndFeesPct, 2)} of Sales)
                </span>
              </div>
            </div>

            {/* 3. Total Order Settlements (Inc GST) */}
            <div className="py-3.5 flex items-center justify-between gap-4 bg-amber-50/30 -mx-6 px-6">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900">
                  Total Order Settlements (Inc GST)
                </span>
                <span
                  title="Total net payout credited by Amazon for all Order, Refund, Fulfilment Fee Refund, and Customer Return Reimbursement transactions"
                  className="w-4 h-4 rounded-full bg-orange-100 text-orange-700 text-[10px] font-bold inline-flex items-center justify-center cursor-help"
                >
                  ?
                </span>
              </div>
              <div className="text-right">
                <span className="text-sm sm:text-base font-bold text-slate-900 tabular-nums">
                  {formatCurrency(totalOrderSettlements)}
                </span>
                <span className="ml-1.5 text-xs font-semibold text-slate-600">
                  ({formatPct(orderSettlementsPct, 2)} of Sales)
                </span>
              </div>
            </div>

            {/* 4. Other Charges (Clickable / Expandable) */}
            <div className="py-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenOtherCharges}
                  className="text-sm font-bold text-slate-800 underline decoration-orange-500 decoration-2 underline-offset-4 hover:text-orange-600 transition-colors cursor-pointer"
                >
                  Other Charges
                </button>
                <span
                  title="Click to view breakdown: Cost of Advertising (PPC), FBA Removal Order Return Fee, FBA Inbound Pickup, Storage & Subscription"
                  className="w-4 h-4 rounded-full bg-orange-100 text-orange-700 text-[10px] font-bold inline-flex items-center justify-center cursor-help"
                >
                  ?
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenOtherCharges}
                className="text-sm sm:text-base font-bold text-rose-600 hover:text-orange-600 tabular-nums cursor-pointer"
              >
                {formatCurrency(otherCharges)}
              </button>
            </div>

            {/* 5. Purchase Cost (Clickable / Expandable) */}
            <div className="py-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenPurchaseCost}
                  className="text-sm font-bold text-slate-800 underline decoration-orange-500 decoration-2 underline-offset-4 hover:text-orange-600 transition-colors cursor-pointer"
                >
                  Purchase Cost
                </button>
                <span
                  title="Click to view SKU-wise Purchase Cost calculation (applied on Delivered & Claimed units)"
                  className="w-4 h-4 rounded-full bg-orange-100 text-orange-700 text-[10px] font-bold inline-flex items-center justify-center cursor-help"
                >
                  ?
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenPurchaseCost}
                className="text-sm sm:text-base font-bold text-slate-900 hover:text-orange-600 tabular-nums cursor-pointer"
              >
                {formatCurrency(cogs)}
              </button>
            </div>

            {/* 6. Profit (Exc GST) */}
            <div
              className={`py-4 -mx-6 px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 ${
                isProfit ? "bg-emerald-50/70" : "bg-rose-50/70"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`text-base font-bold ${
                    isProfit ? "text-emerald-800" : "text-rose-800"
                  }`}
                >
                  Profit (Exc GST)
                </span>
                <span
                  title="Final Profit = Total Order Settlements − Other Charges − Purchase Cost"
                  className="w-4 h-4 rounded-full bg-orange-100 text-orange-700 text-[10px] font-bold inline-flex items-center justify-center cursor-help"
                >
                  ?
                </span>
              </div>
              <div className="text-right">
                <span
                  className={`text-base sm:text-lg font-extrabold tabular-nums ${
                    isProfit ? "text-emerald-700" : "text-rose-700"
                  }`}
                >
                  {formatCurrency(profit)}
                </span>
                <span
                  className={`ml-1.5 text-xs font-bold ${
                    isProfit ? "text-emerald-700" : "text-rose-700"
                  }`}
                >
                  (ROI: {formatPct(roi, 2)})
                </span>
              </div>
            </div>
          </div>

          {/* Benchmark Banner */}
          <div className="px-6 py-3 bg-gradient-to-r from-orange-50/80 to-amber-50/50 border-t border-orange-200/60 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 flex items-center gap-1.5">
              <CheckCircleIcon className="w-4 h-4 text-emerald-600" />
              {benchmarkText}
            </span>
            <span className="font-bold text-orange-700">
              Margin: {formatPct(margin, 2)}
            </span>
          </div>
        </div>

        {/* RIGHT: INTERACTIVE PROFIT WATERFALL DIAGRAM */}
        <div className="lg:col-span-6">
          <InteractiveWaterfallCard
            sales={sales}
            refundsAndFees={refundsAndFees}
            totalOrderSettlements={totalOrderSettlements}
            otherCharges={otherCharges}
            cogs={cogs}
            profit={profit}
            margin={margin}
            roi={roi}
          />
        </div>
      </div>

      {/* ROW 2: SECTION 2 — ORDER FULFILLMENT & RETURN HEALTH */}
      <div className="bg-white rounded-2xl border border-orange-200/80 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 mb-5 border-b border-orange-100">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-orange-600">
              Order &amp; Return Reconciliation Summary (Section 2)
            </h2>
            <p className="text-xs text-slate-600">
              Complete lifecycle breakdown across {od.totalOrders || totalOrders} orders — click any card to inspect individual orders
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-800 font-semibold border border-orange-200">
              FBA: {fd.fbaOrderCount || 0}
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 font-semibold border border-amber-200">
              Easy Ship: {fd.easyShipOrderCount || 0}
            </span>
            {(fd.selfShipOrderCount || 0) > 0 && (
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold">
                Self Ship: {fd.selfShipOrderCount}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {[
            {
              label: "Total Orders",
              count: od.totalOrders || totalOrders,
              pct: 100,
              tone: "bg-slate-50 border-slate-200 text-slate-900",
              pill: "bg-slate-200 text-slate-800",
            },
            {
              label: "Delivered",
              count: od.deliveredOrders || 0,
              pct: od.deliveryPercentage || 0,
              tone: "bg-emerald-50/70 border-emerald-200 text-emerald-900",
              pill: "bg-emerald-100 text-emerald-800",
            },
            {
              label: "Customer Return",
              count: od.customerReturn || 0,
              pct: od.customerReturnPercentage || 0,
              tone: "bg-rose-50/70 border-rose-200 text-rose-900",
              pill: "bg-rose-100 text-rose-800",
            },
            {
              label: "RTO (Courier Ret)",
              count: od.courierReturn || 0,
              pct: od.courierReturnPercentage || 0,
              tone: "bg-amber-50/70 border-amber-200 text-amber-900",
              pill: "bg-amber-100 text-amber-800",
            },
            {
              label: "Claimed (Reimb.)",
              count: od.claimedOrders || 0,
              pct: od.claimedPercentage || 0,
              tone: "bg-blue-50/70 border-blue-200 text-blue-900",
              pill: "bg-blue-100 text-blue-800",
            },
            {
              label: "Cancelled",
              count: od.cancelledOrders || 0,
              pct: od.cancelledPercentage || 0,
              tone: "bg-slate-100/80 border-slate-200 text-slate-700",
              pill: "bg-slate-200 text-slate-700",
            },
          ].map((stat) => (
            <button
              key={stat.label}
              type="button"
              onClick={() => onJumpTab("orders")}
              className={`rounded-xl border p-3.5 text-left transition-all hover:-translate-y-0.5 hover:shadow-sm cursor-pointer ${stat.tone}`}
            >
              <div className="text-xs font-semibold opacity-80">{stat.label}</div>
              <div className="text-2xl font-extrabold tabular-nums mt-1">
                {stat.count}
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${stat.pill}`}>
                  {formatPct(stat.pct, 1)}
                </span>
                <span className="text-[11px] font-medium opacity-70">View →</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   INTERACTIVE WATERFALL CARD
   ========================================================================== */
function InteractiveWaterfallCard({
  sales,
  refundsAndFees,
  totalOrderSettlements,
  otherCharges,
  cogs,
  profit,
  margin,
  roi,
}) {
  const [hoveredStep, setHoveredStep] = useState(null);

  const steps = [
    {
      id: "sales",
      label: "Sales (Inc GST)",
      amount: sales,
      pct: 100,
      color: "from-orange-500 to-amber-500",
      textClass: "text-orange-700",
      desc: "Gross customer order value inclusive of GST",
    },
    {
      id: "refunds",
      label: "Refunds, Cancels & Order Fees",
      amount: -Math.abs(refundsAndFees),
      pct: clamp(safePct(Math.abs(refundsAndFees), sales)),
      color: "from-rose-500 to-orange-500",
      textClass: "text-rose-600",
      desc: "Amazon Referral, Closing, FBA weight fees, Cancellations & Customer Refunds",
    },
    {
      id: "settlement",
      label: "Total Order Settlements",
      amount: totalOrderSettlements,
      pct: clamp(safePct(totalOrderSettlements, sales)),
      color: "from-amber-500 to-orange-400",
      textClass: "text-amber-700",
      desc: "Net order-level payout settled by Amazon",
    },
    {
      id: "other",
      label: "Other Charges (PPC & FBA)",
      amount: -Math.abs(otherCharges),
      pct: clamp(safePct(Math.abs(otherCharges), sales)),
      color: "from-rose-400 to-pink-500",
      textClass: "text-rose-600",
      desc: "Sponsored Ads (PPC), FBA Removal Return Fees, Storage & Subscription",
    },
    {
      id: "cogs",
      label: "Purchase Cost (COGS)",
      amount: -Math.abs(cogs),
      pct: clamp(safePct(Math.abs(cogs), sales)),
      color: "from-slate-500 to-slate-600",
      textClass: "text-slate-700",
      desc: "Product landing cost applied on Net Delivered & Claimed units",
    },
    {
      id: "profit",
      label: profit >= 0 ? "Final Profit (Exc GST)" : "Net Loss",
      amount: profit,
      pct: clamp(safePct(Math.abs(profit), sales)),
      color: profit >= 0 ? "from-emerald-500 to-teal-500" : "from-rose-600 to-red-600",
      textClass: profit >= 0 ? "text-emerald-700" : "text-rose-700",
      desc: `Net take-home profit — Margin: ${formatPct(margin, 2)} | ROI: ${formatPct(roi, 2)}`,
    },
  ];

  const active = hoveredStep || steps[steps.length - 1];

  return (
    <div className="bg-white rounded-2xl border border-orange-200/80 shadow-sm p-6">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-orange-100">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Interactive Profit Waterfall
          </h3>
          <p className="text-xs text-slate-600">
            Hover any bar to inspect how every ₹100 of sales flows into profit
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          ROI: {formatPct(roi, 1)}
        </span>
      </div>

      <div className="space-y-3">
        {steps.map((s) => {
          const isHovered = active?.id === s.id;
          return (
            <div
              key={s.id}
              onMouseEnter={() => setHoveredStep(s)}
              onMouseLeave={() => setHoveredStep(null)}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                isHovered
                  ? "bg-orange-50/60 border-orange-300 shadow-xs"
                  : "bg-slate-50/40 border-slate-100"
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-bold text-slate-800">{s.label}</span>
                <div className="flex items-center gap-2">
                  <span className={`font-extrabold tabular-nums ${s.textClass}`}>
                    {formatCurrency(s.amount)}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-white text-[10px] font-bold text-slate-600 border border-slate-200">
                    {formatPct(s.pct, 1)}
                  </span>
                </div>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-200/70 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${s.color} transition-all duration-300`}
                  style={{ width: `${Math.max(4, s.pct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Inspector Footer */}
      <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-orange-50/90 to-amber-50/60 border border-orange-200/80 flex items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-orange-600">
            Hover Inspector • {active.label}
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5">{active.desc}</div>
        </div>
        <div className="text-right">
          <div className="text-sm font-extrabold text-slate-900 tabular-nums">
            {formatCurrency(active.amount)}
          </div>
          <div className="text-[10px] font-semibold text-orange-700">
            {formatPct(active.pct, 1)} of Gross Sales
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   SECTION 3: SKU WISE DETAILS (Exact EcomWay Screenshot 2 Layout + VIEW Modal)
   ========================================================================== */
function SkuProfitabilitySection({ skuList, onSelectSku }) {
  const [tierFilter, setTierFilter] = useState("ALL");
  const [skuSearch, setSkuSearch] = useState("ALL");
  const [maxSettlement, setMaxSettlement] = useState("");
  const [sortDir, setSortDir] = useState("desc");

  const counts = useMemo(() => {
    const c = { ALL: skuList.length, HIGH: 0, MEDIUM: 0, LOW: 0 };
    skuList.forEach((s) => {
      const t = s.profitTier || (Number(s.totalProfit) > 5000 ? "HIGH" : Number(s.totalProfit) > 0 ? "MEDIUM" : "LOW");
      c[t] = (c[t] || 0) + 1;
    });
    return c;
  }, [skuList]);

  const filteredSkus = useMemo(() => {
    return skuList
      .filter((s) => {
        const t = s.profitTier || (Number(s.totalProfit) > 5000 ? "HIGH" : Number(s.totalProfit) > 0 ? "MEDIUM" : "LOW");
        if (tierFilter !== "ALL" && t !== tierFilter) return false;
        if (skuSearch !== "ALL" && s.sku !== skuSearch) return false;
        if (maxSettlement !== "" && Number(s.settlement) > Number(maxSettlement)) return false;
        return true;
      })
      .sort((a, b) =>
        sortDir === "desc"
          ? Number(b.totalProfit) - Number(a.totalProfit)
          : Number(a.totalProfit) - Number(b.totalProfit)
      );
  }, [skuList, tierFilter, skuSearch, maxSettlement, sortDir]);

  const totalSkuProfit = useMemo(
    () => skuList.reduce((acc, s) => acc + (Number(s.totalProfit) || 0), 0),
    [skuList]
  );

  const downloadCsv = () => {
    const headers = ["Product", "SKU", "ASIN", "Units", "Returns %", "Settlement", "Purchase Cost", "Profit"];
    const rows = filteredSkus.map((s) => [
      `"${skuDisplayName(s).replace(/"/g, '""')}"`,
      `"${s.sku}"`,
      `"${s.asin || "N/A"}"`,
      s.unitsSold || 0,
      `${(Number(s.returnPercentage) || 0).toFixed(1)}%`,
      (Number(s.settlement) || 0).toFixed(2),
      (Number(s.totalPurchaseCost ?? (Number(s.costPrice || 0) * Number(s.successfulSales || 0))) || 0).toFixed(2),
      (Number(s.totalProfit) || 0).toFixed(2),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sku-wise-details.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-orange-200/80 shadow-sm overflow-hidden">
      {/* Header matching EcomWay Section 3 */}
      <div className="p-6 border-b border-orange-100">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-orange-600">
              SKU Wise Details (Section 3)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Tap VIEW on any SKU to see settlement, fees, cost, and unit profit details.
            </p>
            <p className="text-sm font-bold text-slate-800 mt-1">
              Total SKU Order Profit: <span className="text-emerald-700">{formatCurrency(totalSkuProfit)}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={downloadCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-orange-300 text-orange-700 hover:bg-orange-50 text-xs font-bold transition-colors cursor-pointer self-start"
          >
            <DownloadIcon className="w-4 h-4" />
            DOWNLOAD CSV
          </button>
        </div>

        {/* Tier Tabs + Filters */}
        <div className="mt-5 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-6 overflow-x-auto">
            {[
              { id: "ALL", label: `ALL (${counts.ALL})` },
              { id: "HIGH", label: `HIGH PROFIT (${counts.HIGH})` },
              { id: "MEDIUM", label: `MEDIUM PROFIT (${counts.MEDIUM})` },
              { id: "LOW", label: `LOW PROFIT (${counts.LOW})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTierFilter(t.id)}
                className={`pb-2.5 text-xs sm:text-sm font-bold tracking-wide border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  tierFilter === t.id
                    ? "border-orange-500 text-orange-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                SKU Search
              </label>
              <select
                value={skuSearch}
                onChange={(e) => setSkuSearch(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 bg-white focus:outline-none focus:border-orange-500"
              >
                <option value="ALL">All ({skuList.length})</option>
                {skuList.map((s) => (
                  <option key={s.sku} value={s.sku}>
                    {s.sku}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Max Settlement
              </label>
              <input
                type="number"
                placeholder="₹ Any"
                value={maxSettlement}
                onChange={(e) => setMaxSettlement(e.target.value)}
                className="w-32 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 bg-white focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SKU Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/90 border-b border-slate-200 text-xs font-bold text-slate-600">
              <th className="py-3.5 px-5 min-w-[280px]">Product</th>
              <th className="py-3.5 px-4 text-center">Units</th>
              <th className="py-3.5 px-4 text-center">Returns</th>
              <th className="py-3.5 px-4 text-right">Settlement</th>
              <th className="py-3.5 px-4 text-right">Purchase Cost</th>
              <th
                onClick={() => setSortDir((d) => (d === "desc" ? "asc" : "desc"))}
                className="py-3.5 px-4 text-right cursor-pointer select-none text-slate-900 hover:text-orange-600"
              >
                Profit {sortDir === "desc" ? "↓" : "↑"}
              </th>
              <th className="py-3.5 px-5 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 text-sm">
            {filteredSkus.map((s) => {
              const purchaseCost =
                s.totalPurchaseCost !== undefined && s.totalPurchaseCost !== null
                  ? Number(s.totalPurchaseCost)
                  : Number(s.costPrice || 0) * Number(s.successfulSales || 0);
              const profitVal = Number(s.totalProfit) || 0;

              return (
                <tr
                  key={s.sku}
                  className="hover:bg-orange-50/40 transition-colors"
                >
                  <td className="py-4 px-5">
                    <div className="font-bold text-slate-900 line-clamp-2 text-xs sm:text-sm leading-snug">
                      {skuDisplayName(s)}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                        SKU: <strong className="text-slate-800">{s.sku}</strong>
                        <CopyButton text={s.sku} label="SKU" />
                      </span>
                      <span className="text-slate-300">|</span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        ASIN:{" "}
                        <strong className="text-orange-600">
                          {s.asin && s.asin !== "N/A" ? s.asin : "N/A"}
                        </strong>
                        {s.asin && s.asin !== "N/A" && (
                          <CopyButton text={s.asin} label="ASIN" />
                        )}
                      </span>
                    </div>
                  </td>

                  <td className="py-4 px-4 text-center font-bold text-slate-900 tabular-nums">
                    {s.unitsSold || 0}
                  </td>

                  <td className="py-4 px-4 text-center font-semibold text-slate-700 tabular-nums">
                    {(Number(s.returnPercentage) || 0).toFixed(1)}%
                  </td>

                  <td className="py-4 px-4 text-right font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(s.settlement)}
                  </td>

                  <td className="py-4 px-4 text-right font-semibold text-slate-700 tabular-nums">
                    {formatCurrency(purchaseCost)}
                  </td>

                  <td
                    className={`py-4 px-4 text-right font-bold tabular-nums ${
                      profitVal >= 0 ? "text-emerald-700" : "text-rose-600"
                    }`}
                  >
                    {formatCurrency(profitVal)}
                  </td>

                  <td className="py-4 px-5 text-center">
                    <button
                      type="button"
                      onClick={() => onSelectSku(s)}
                      className="px-3 py-1.5 rounded-lg border border-orange-300 text-orange-600 hover:bg-orange-500 hover:text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      VIEW
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==========================================================================
   SECTION 4 & 5: ORDER-LEVEL RECONCILIATION + MULTI-SKU ORDERS (Screenshots 3 & 4)
   ========================================================================== */
function OrderReconciliationSection({
  orderList,
  multiOrders,
  orderDetails,
  onSelectOrder,
}) {
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const statusCounts = useMemo(() => {
    const counts = {
      All: orderList.length,
      Cancelled: 0,
      Claimed: 0,
      Delivered: 0,
      RTO: 0,
      Returned: 0,
    };
    orderList.forEach((o) => {
      const st = o.status || "Delivered";
      if (counts[st] !== undefined) counts[st]++;
    });
    return counts;
  }, [orderList]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orderList.filter((o) => {
      if (statusFilter !== "All" && o.status !== statusFilter) return false;
      if (
        q &&
        !(o.orderId || "").toLowerCase().includes(q) &&
        !(o.sku || "").toLowerCase().includes(q) &&
        !(o.state || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orderList, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const paginatedOrders = filteredOrders.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const handleFilterChange = (st) => {
    setStatusFilter(st);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* SECTION 4: ORDER-LEVEL BREAKDOWN (Exact EcomWay Screenshot 3 Layout) */}
      <div className="bg-white rounded-2xl border border-orange-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-orange-100 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-orange-600">
                Order-Level Reconciliation Breakdown
              </h2>
              <p className="text-xs text-slate-600">
                Every order matched with its settlement, refund, RTO, reimbursement, and purchase cost
              </p>
            </div>
            <input
              type="text"
              placeholder="Search Order ID, SKU, or State..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="w-full sm:w-64 px-3.5 py-2 rounded-xl border border-orange-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-orange-500"
            />
          </div>

          {/* Filter Pills matching Screenshot 3 */}
          <div className="flex flex-wrap items-center gap-2">
            {["All", "Cancelled", "Claimed", "Delivered", "RTO", "Returned"].map(
              (st) => {
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleFilterChange(st)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? "bg-orange-500 text-white border-orange-500 shadow-xs"
                        : "bg-white text-orange-600 border-orange-300 hover:bg-orange-50"
                    }`}
                  >
                    {st} ({statusCounts[st] || 0})
                  </button>
                );
              }
            )}
          </div>
        </div>

        {/* Orange Header Table matching Screenshot 3 */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-3 text-center">Units</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Settlement</th>
                <th className="py-3 px-4 text-right">Purchase</th>
                <th className="py-3 px-4 text-right">Profit</th>
                <th className="py-3 px-4 text-center">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 text-xs sm:text-sm">
              {paginatedOrders.map((o, idx) => {
                const profitVal = Number(o.profit) || 0;
                const badgeClass =
                  STATUS_BADGE_MAP[o.status] || STATUS_BADGE_MAP.Delivered;
                return (
                  <tr
                    key={`${o.orderId}-${o.sku}-${idx}`}
                    className="hover:bg-orange-50/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-semibold text-slate-800 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <span>{o.orderId}</span>
                        <CopyButton text={o.orderId} label="Order ID" />
                      </div>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {o.sku}
                    </td>
                    <td className="py-3 px-3 text-center font-semibold text-slate-800">
                      {o.units}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${badgeClass}`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(o.settlement)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-slate-700 tabular-nums">
                      {formatCurrency(o.purchaseCost)}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-bold tabular-nums ${
                        profitVal >= 0 ? "text-emerald-700" : "text-rose-600"
                      }`}
                    >
                      {formatCurrency(profitVal)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => onSelectOrder(o)}
                        className="px-2.5 py-1 rounded border border-orange-300 text-orange-600 hover:bg-orange-500 hover:text-white text-[11px] font-bold transition-colors cursor-pointer"
                      >
                        VIEW
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span>
            Showing{" "}
            <strong>
              {filteredOrders.length === 0 ? 0 : (page - 1) * pageSize + 1}
            </strong>{" "}
            –{" "}
            <strong>
              {Math.min(page * pageSize, filteredOrders.length)}
            </strong>{" "}
            of <strong>{filteredOrders.length}</strong> orders
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 rounded-lg border border-slate-300 bg-white font-semibold disabled:opacity-40 cursor-pointer"
            >
              Prev
            </button>
            <span className="font-bold text-slate-800">
              Page {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1 rounded-lg border border-slate-300 bg-white font-semibold disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 5: MULTI ORDERS (Exact EcomWay Screenshot 4 Layout) */}
      <div className="bg-white rounded-2xl border border-orange-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-orange-100">
          <h2 className="text-lg sm:text-xl font-bold text-orange-600">
            Multi Orders ({multiOrders.length})
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Orders with multiple SKUs or multiple units in the same Order ID
          </p>
        </div>

        {multiOrders.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No multi-item orders found in this period.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600">
                  <th className="py-3 px-6">Order Id</th>
                  <th className="py-3 px-6">SKUs</th>
                  <th className="py-3 px-6 text-right">Settlement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 text-sm">
                {multiOrders.map((mo) => (
                  <tr key={mo.orderId} className="hover:bg-orange-50/30">
                    <td className="py-4 px-6 font-medium text-slate-700 align-top whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <span>{mo.orderId}</span>
                        <CopyButton text={mo.orderId} label="Order ID" />
                      </div>
                    </td>
                    <td className="py-4 px-6 space-y-2">
                      {(mo.items || []).map((it, idx) => (
                        <div key={idx}>
                          <div className="font-bold text-slate-900">{it.sku}</div>
                          <div className="text-xs text-slate-500">
                            Units: {it.units} | ASIN:{" "}
                            <span className="text-orange-600 font-semibold">
                              {it.asin || "N/A"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </td>
                    <td className="py-4 px-6 text-right font-bold text-slate-900 tabular-nums align-top">
                      {formatCurrency(mo.totalSettlement)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==========================================================================
   SECTION 6: SKU-WISE STATE BREAKDOWN (Exact EcomWay Screenshot 5 Expandable Table)
   ========================================================================== */
function StateBreakdownSection({ stateBreakdowns }) {
  const [expandedSku, setExpandedSku] = useState(null);

  const toggleSku = (sku) => {
    setExpandedSku((prev) => (prev === sku ? null : sku));
  };

  return (
    <div className="bg-white rounded-2xl border border-orange-200/80 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-orange-100">
        <h2 className="text-lg sm:text-xl font-bold text-orange-600">
          SKU-Wise State Breakdown
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          Which states each SKU was ordered from — click a row to expand state-level performance
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 px-5 min-w-[260px]">SKU / Product</th>
              <th className="py-3.5 px-3 text-right">Total</th>
              <th className="py-3.5 px-3 text-right text-emerald-700">DEL</th>
              <th className="py-3.5 px-3 text-right text-blue-700">CLM</th>
              <th className="py-3.5 px-3 text-right text-rose-700">RET</th>
              <th className="py-3.5 px-3 text-right text-amber-700">RTO</th>
              <th className="py-3.5 px-3 text-right text-slate-600">CAN</th>
              <th className="py-3.5 px-5 text-right min-w-[120px]">RET %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 text-sm">
            {stateBreakdowns.map((row) => {
              const isExpanded = expandedSku === row.sku;
              const retPct = Number(row.returnPercentage) || 0;
              return (
                <>
                  <tr
                    key={row.sku}
                    onClick={() => toggleSku(row.sku)}
                    className="hover:bg-orange-50/50 transition-colors cursor-pointer"
                  >
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400 font-bold">
                          {isExpanded ? "▼" : "▶"}
                        </span>
                        <span className="font-bold text-slate-900">{row.sku}</span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 text-orange-700">
                          {row.statesCount || (row.states || []).length} states
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 truncate max-w-md pl-5 mt-0.5">
                        {row.productName}
                      </div>
                    </td>
                    <td className="py-4 px-3 text-right font-bold text-slate-900 tabular-nums">
                      {row.totalOrders}
                    </td>
                    <td className="py-4 px-3 text-right font-bold text-emerald-600 tabular-nums">
                      {row.delivered}
                    </td>
                    <td className="py-4 px-3 text-right font-semibold text-blue-600 tabular-nums">
                      {row.claimed}
                    </td>
                    <td className="py-4 px-3 text-right font-semibold text-rose-600 tabular-nums">
                      {row.returned}
                    </td>
                    <td className="py-4 px-3 text-right font-semibold text-amber-600 tabular-nums">
                      {row.rto}
                    </td>
                    <td className="py-4 px-3 text-right font-semibold text-slate-500 tabular-nums">
                      {row.cancelled}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-2 justify-end w-full">
                        <div className="w-14 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full bg-rose-500 rounded-full"
                            style={{ width: `${clamp(retPct, 0, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-rose-600 tabular-nums w-11 text-right">
                          {retPct.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                  </tr>

                  {isExpanded &&
                    (row.states || []).map((st) => (
                      <tr
                        key={`${row.sku}-${st.stateName}`}
                        className="bg-orange-50/25 text-xs"
                      >
                        <td className="py-2.5 pl-11 pr-5 font-semibold text-slate-700">
                          📍 {st.stateName}
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-slate-800 tabular-nums">
                          {st.total}
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-emerald-600 tabular-nums">
                          {st.delivered}
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-blue-600 tabular-nums">
                          {st.claimed}
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-rose-600 tabular-nums">
                          {st.returned}
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-amber-600 tabular-nums">
                          {st.rto}
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-slate-500 tabular-nums">
                          {st.cancelled}
                        </td>
                        <td className="py-2.5 px-5 text-right font-bold text-rose-600 tabular-nums">
                          {(Number(st.returnPercentage) || 0).toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                </>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==========================================================================
   SECTION 7: OVERHEADS & BANK TRANSFERS
   ========================================================================== */
function OverheadsAndTransfersSection({ otherCharges, breakdown, bankTransfers }) {
  const lineItems = breakdown?.lineItems || [];
  const totalTransferred = bankTransfers.reduce(
    (acc, b) => acc + (Number(b.amount) || 0),
    0
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Non-Order Overheads Breakdown */}
      <div className="lg:col-span-6 bg-white rounded-2xl border border-orange-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-orange-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-orange-600">
              Other Charges Breakdown (PPC &amp; FBA Fees)
            </h2>
            <p className="text-xs text-slate-600">
              Account-level expenses deducted from your settlement balance
            </p>
          </div>
          <span className="text-base font-extrabold text-rose-600">
            {formatCurrency(otherCharges)}
          </span>
        </div>

        <div className="divide-y divide-slate-100 p-6 space-y-3">
          {lineItems.length > 0 ? (
            lineItems.map((item, i) => (
              <div key={i} className="pt-3 first:pt-0 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-slate-800">
                    {item.description}
                  </div>
                  <div className="text-xs text-slate-500">
                    Category: {item.category} • {item.count} transactions
                  </div>
                </div>
                <span className="text-sm font-bold text-rose-600 tabular-nums">
                  {formatCurrency(item.amount)}
                </span>
              </div>
            ))
          ) : (
            <div className="text-sm text-slate-500">No overhead charges recorded.</div>
          )}
        </div>
      </div>

      {/* Right: Actual Bank Transfers */}
      <div className="lg:col-span-6 bg-white rounded-2xl border border-orange-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-orange-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-orange-600">
              Bank Transfers ({bankTransfers.length})
            </h2>
            <p className="text-xs text-slate-600">
              Payouts disbursed by Amazon to your bank account
            </p>
          </div>
          <span className="text-base font-extrabold text-emerald-700">
            {formatCurrency(totalTransferred)}
          </span>
        </div>

        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600">
                <th className="py-3 px-5">Date</th>
                <th className="py-3 px-5">Bank Account / Description</th>
                <th className="py-3 px-5 text-right">Amount Disbursed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {bankTransfers.map((b, idx) => (
                <tr key={idx} className="hover:bg-orange-50/30">
                  <td className="py-3 px-5 font-medium text-slate-700">
                    {formatDate(b.date)}
                  </td>
                  <td className="py-3 px-5 font-semibold text-slate-900">
                    {b.account}
                  </td>
                  <td className="py-3 px-5 text-right font-bold text-emerald-700 tabular-nums">
                    {formatCurrency(b.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   MODALS (SKU VIEW, ORDER VIEW, OTHER CHARGES, PURCHASE COST)
   ========================================================================== */
function SkuDetailModal({ sku, onClose }) {
  const purchaseCost =
    sku.totalPurchaseCost !== undefined && sku.totalPurchaseCost !== null
      ? Number(sku.totalPurchaseCost)
      : Number(sku.costPrice || 0) * Number(sku.successfulSales || 0);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl border border-orange-200 shadow-xl max-w-xl w-full overflow-hidden"
      >
        <div className="px-6 py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider opacity-90">
              SKU Deep-Dive Breakdown
            </div>
            <div className="text-lg font-extrabold">{sku.sku}</div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 text-white font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm">
          <div>
            <div className="font-bold text-slate-900">{skuDisplayName(sku)}</div>
            <div className="text-xs text-slate-500 mt-1">
              ASIN: <strong className="text-orange-600">{sku.asin || "N/A"}</strong> • Unit Cost:{" "}
              <strong>{formatCurrency(sku.costPrice)}</strong>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2 text-center bg-orange-50/60 p-3 rounded-xl border border-orange-200/70">
            <div>
              <div className="text-[11px] text-slate-500 font-semibold">Delivered</div>
              <div className="font-extrabold text-emerald-700">{sku.deliveredUnits ?? sku.successfulSales ?? 0}</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 font-semibold">Claimed</div>
              <div className="font-extrabold text-blue-700">{sku.claimedUnits ?? 0}</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 font-semibold">Returned</div>
              <div className="font-extrabold text-rose-700">{sku.returnedUnits ?? sku.returnCount ?? 0}</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 font-semibold">RTO</div>
              <div className="font-extrabold text-amber-700">{sku.rtoUnits ?? 0}</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 font-semibold">Cancelled</div>
              <div className="font-extrabold text-slate-600">{sku.cancelledUnits ?? 0}</div>
            </div>
          </div>

          <div className="divide-y divide-slate-100 border-t border-b border-slate-200 py-2">
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">Gross Sales (Inc GST)</span>
              <span className="font-bold text-slate-900">{formatCurrency(sku.grossSales)}</span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">Amazon Selling Fees</span>
              <span className="font-semibold text-rose-600">{formatCurrency(sku.sellingFees)}</span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">FBA / Easy Ship Fees</span>
              <span className="font-semibold text-rose-600">{formatCurrency(sku.fbaFees)}</span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">TCS, Closing &amp; Other Tx Fees</span>
              <span className="font-semibold text-rose-600">{formatCurrency(sku.otherFees)}</span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">Customer Refunds Deducted</span>
              <span className="font-semibold text-rose-600">{formatCurrency(sku.refundAmount)}</span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">Claims &amp; Fee Reimbursements</span>
              <span className="font-semibold text-emerald-700">{formatCurrency(sku.reimbursementAmount)}</span>
            </div>
            <div className="py-2.5 flex justify-between bg-amber-50/50 px-2 rounded">
              <span className="font-bold text-slate-900">Net SKU Settlement</span>
              <span className="font-extrabold text-slate-900">{formatCurrency(sku.settlement)}</span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">
                Purchase Cost ({sku.successfulSales || 0} net units × {formatCurrency(sku.costPrice)})
              </span>
              <span className="font-bold text-slate-800">{formatCurrency(purchaseCost)}</span>
            </div>
            <div className="py-2.5 flex justify-between bg-emerald-50/70 px-2 rounded">
              <span className="font-extrabold text-emerald-900">Net SKU Profit</span>
              <span className="font-extrabold text-emerald-700">
                {formatCurrency(sku.totalProfit)} (ROI: {formatPct(sku.roiPercentage, 1)})
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function OrderDetailModal({ order, onClose }) {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl border border-orange-200 shadow-xl max-w-lg w-full overflow-hidden"
      >
        <div className="px-6 py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider opacity-90">
              Order Reconciliation Details
            </div>
            <div className="text-base font-extrabold">{order.orderId}</div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 text-white font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-bold text-slate-900">{order.sku}</div>
              <div className="text-xs text-slate-500">
                {formatDate(order.purchaseDate)} • {order.fulfillment || "FBA"} • {order.state || "INDIA"}
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-md text-xs font-bold border ${
                STATUS_BADGE_MAP[order.status] || STATUS_BADGE_MAP.Delivered
              }`}
            >
              {order.status}
            </span>
          </div>

          <div className="divide-y divide-slate-100 border-t border-b border-slate-200 py-2">
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">Gross Sale Value (Inc GST)</span>
              <span className="font-bold text-slate-900">{formatCurrency(order.grossSale)}</span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">Selling / Referral Fees</span>
              <span className="font-semibold text-rose-600">{formatCurrency(order.sellingFees)}</span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">FBA / Shipping Fees</span>
              <span className="font-semibold text-rose-600">{formatCurrency(order.fbaFees)}</span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">Other Transaction Fees &amp; TCS</span>
              <span className="font-semibold text-rose-600">{formatCurrency(order.otherFees)}</span>
            </div>
            {Number(order.refundAmount) !== 0 && (
              <div className="py-2 flex justify-between">
                <span className="text-slate-600">Refund Reversal</span>
                <span className="font-semibold text-rose-600">{formatCurrency(order.refundAmount)}</span>
              </div>
            )}
            {Number(order.reimbursementAmount) !== 0 && (
              <div className="py-2 flex justify-between">
                <span className="text-slate-600">Reimbursement / Fee Refund</span>
                <span className="font-semibold text-emerald-700">{formatCurrency(order.reimbursementAmount)}</span>
              </div>
            )}
            <div className="py-2.5 flex justify-between bg-amber-50/50 px-2 rounded">
              <span className="font-bold text-slate-900">Net Order Settlement</span>
              <span className="font-extrabold text-slate-900">{formatCurrency(order.settlement)}</span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-600">Purchase Cost ({order.units} units)</span>
              <span className="font-bold text-slate-800">{formatCurrency(order.purchaseCost)}</span>
            </div>
            <div className="py-2.5 flex justify-between bg-emerald-50/70 px-2 rounded">
              <span className="font-extrabold text-emerald-900">Net Order Profit</span>
              <span className="font-extrabold text-emerald-700">{formatCurrency(order.profit)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function OtherChargesModal({ otherCharges, breakdown, onClose }) {
  const items = breakdown?.lineItems || [];
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl border border-orange-200 shadow-xl max-w-md w-full overflow-hidden"
      >
        <div className="px-6 py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white flex items-center justify-between">
          <div className="font-extrabold">Other Charges Breakdown</div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 text-white font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
        <div className="p-6 space-y-3 text-sm">
          {items.map((it, idx) => (
            <div key={idx} className="flex justify-between py-2 border-b border-slate-100">
              <div>
                <div className="font-bold text-slate-800">{it.description}</div>
                <div className="text-xs text-slate-500">{it.count} transactions</div>
              </div>
              <span className="font-bold text-rose-600">{formatCurrency(it.amount)}</span>
            </div>
          ))}
          <div className="flex justify-between pt-2 font-extrabold text-base text-slate-900">
            <span>Total Other Charges</span>
            <span className="text-rose-600">{formatCurrency(otherCharges)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function PurchaseCostModal({ cogs, skuList, onClose }) {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl border border-orange-200 shadow-xl max-w-lg w-full overflow-hidden"
      >
        <div className="px-6 py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white flex items-center justify-between">
          <div className="font-extrabold">Purchase Cost (COGS) Breakdown</div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 text-white font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
        <div className="p-6 space-y-2 max-h-96 overflow-y-auto text-sm">
          <p className="text-xs text-slate-500 mb-3">
            Purchase cost is calculated on Net Delivered + Claimed units (Returned, RTO &amp; Cancelled units are excluded as inventory returns).
          </p>
          {skuList.map((s) => {
            const pc =
              s.totalPurchaseCost !== undefined && s.totalPurchaseCost !== null
                ? Number(s.totalPurchaseCost)
                : Number(s.costPrice || 0) * Number(s.successfulSales || 0);
            return (
              <div key={s.sku} className="flex justify-between py-2 border-b border-slate-100">
                <div>
                  <div className="font-bold text-slate-800">{s.sku}</div>
                  <div className="text-xs text-slate-500">
                    {s.successfulSales || 0} net units × {formatCurrency(s.costPrice)}
                  </div>
                </div>
                <span className="font-bold text-slate-900">{formatCurrency(pc)}</span>
              </div>
            );
          })}
          <div className="flex justify-between pt-3 font-extrabold text-base text-slate-900">
            <span>Total Purchase Cost</span>
            <span>{formatCurrency(cogs)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

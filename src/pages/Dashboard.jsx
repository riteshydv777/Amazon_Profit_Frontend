import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { getToken, logout, getUserAccess } from "../utils/auth";
import { fetchCurrentUser } from "../api/auth";
import axios from "axios";
import DetailedProfitReport from "./DetailedProfitReport";
import DashboardNavbar from "../components/DashboardNavbar";
import ComingSoonModal from "../components/ComingSoonModal";
import {
  ChartBarIcon,
  CalculatorIcon,
  CubeSkuIcon,
  TrendUpIcon,
  WalletFeeIcon,
  ReturnBoxIcon,
  ShieldCheckIcon,
  DocumentCsvIcon,
  CloudUploadIcon,
  BoltIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ClockIcon,
  SparklesIcon,
} from "../components/Icons";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [step, setStep] = useState(0);
  const [selectedTool, setSelectedTool] = useState(null);
  const [comingSoonTool, setComingSoonTool] = useState(null);
  const [userName, setUserName] = useState("Seller");
  const [orderFile, setOrderFile] = useState(null);
  const [orderSummary, setOrderSummary] = useState(null);
  const [paymentFile, setPaymentFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [skus, setSkus] = useState([]);
  const [skuMetadata, setSkuMetadata] = useState([]);
  const [skuCosts, setSkuCosts] = useState({});
  const [bulkCost, setBulkCost] = useState("");
  const [reportData, setReportData] = useState(null);
  const [message, setMessage] = useState("");
  const [accessInfo, setAccessInfo] = useState(() => getUserAccess());

  useEffect(() => {
    const email = localStorage.getItem("userEmail");
    if (email) setUserName(email.split("@")[0]);
    fetchCurrentUser()
      .then((profile) => {
        if (profile) {
          setAccessInfo({
            planName: profile.planName,
            freeAccessUntil: profile.freeAccessUntil,
            freeAccessActive: profile.freeAccessActive,
            remainingDays: profile.remainingDays,
            remainingHours: profile.remainingHours,
          });
        }
      })
      .catch(() => {});
  }, []);

  // Synchronize header navigation clicks, query params, and browser back/forward buttons
  useEffect(() => {
    const tool = searchParams.get("tool");
    if (location.state?.resetWorkspace || !tool) {
      setSelectedTool(null);
      setStep(0);
      setMessage("");
    } else if (tool === "profit-analysis") {
      setSelectedTool("profit-analysis");
      if (location.state?.openProfitAnalysis) {
        setStep(0);
        setMessage("");
      }
    }
  }, [location.key, searchParams, location.state]);

  const formatCurrency = (v) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(v || 0);

  // ================= NAVIGATION HELPERS =================

  const openProfitAnalysis = (initialStep = 0) => {
    setSelectedTool("profit-analysis");
    setStep(initialStep);
    setMessage("");
    setSearchParams({ tool: "profit-analysis" });
  };

  const backToWorkspace = () => {
    setSelectedTool(null);
    setStep(0);
    setMessage("");
    setSearchParams({});
  };

  // ================= API LOGIC =================

  const handleOrderUpload = async () => {
    if (!orderFile) return;
    setLoading(true);
    setMessage("");
    try {
      const fd = new FormData();
      fd.append("file", orderFile);

      const res = await axios.post(`${API_BASE}/api/upload/orders`, fd, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      if (res.data?.data) setOrderSummary(res.data.data);
      setStep(2);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate("/login?expired=true");
        return;
      }
      setMessage(
        err.response?.data?.message ||
          "Order upload failed. Please check your file format."
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentUpload = async () => {
    if (!paymentFile) return;
    setLoading(true);
    setMessage("");

    try {
      const fd = new FormData();
      fd.append("file", paymentFile);

      await axios.post(`${API_BASE}/api/upload/settlement`, fd, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      const skuRes = await axios.get(`${API_BASE}/api/sku`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      const list = Array.isArray(skuRes.data)
        ? skuRes.data
        : skuRes.data?.data || [];
      const unique = [
        ...new Set(
          list
            .filter((s) => s && typeof s === "string" && s.trim().length > 0)
            .map((s) => s.trim().toUpperCase())
        ),
      ].sort();
      setSkus(unique);

      // Fetch rich SKU metadata (product title, ASIN, order count)
      try {
        const metaRes = await axios.get(`${API_BASE}/api/sku/metadata`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (Array.isArray(metaRes.data)) {
          setSkuMetadata(metaRes.data);
        }
      } catch {
        // Fallback gracefully
      }

      let savedMap = {};
      try {
        const costRes = await axios.get(`${API_BASE}/api/sku-cost`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (Array.isArray(costRes.data)) {
          costRes.data.forEach((c) => {
            if (c.sku) savedMap[c.sku.toUpperCase()] = c.costPrice;
          });
        }
      } catch {
        // Ignore if none saved yet
      }

      const init = {};
      unique.forEach((s) => {
        init[s] = savedMap[s] ?? "";
      });
      setSkuCosts(init);

      setStep(3);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate("/login?expired=true");
        return;
      }
      setMessage(
        err.response?.data?.message ||
          "Settlement upload failed. Please check your CSV file."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSkuCostSubmit = async () => {
    setLoading(true);
    setMessage("");

    try {
      await Promise.all(
        Object.entries(skuCosts).map(([sku, cost]) =>
          axios.put(
            `${API_BASE}/api/sku-cost`,
            { sku, costPrice: parseFloat(cost) || 0 },
            { headers: { Authorization: `Bearer ${getToken()}` } }
          )
        )
      );

      const res = await axios.get(`${API_BASE}/api/profit/detailed`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      setReportData(res.data.data || res.data);
      setStep(4);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate("/login?expired=true");
        return;
      }
      setMessage(err.response?.data?.message || "Report generation failed.");
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
    if (!reportData || !reportData.skuWiseDetails) return;

    const headers = [
      "SKU",
      "Units Sold",
      "Returns",
      "Successful Sales",
      "Cost Price",
      "Settlement",
      "Return Loss",
      "Total Profit",
    ];
    const rows = reportData.skuWiseDetails.map((sku) => [
      sku.sku,
      sku.unitsSold || 0,
      sku.returnCount || 0,
      sku.successfulSales || 0,
      sku.costPrice || 0,
      sku.settlement || 0,
      sku.returnLoss || 0,
      sku.totalProfit || 0,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((r) => r.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `ecom_analytics_profit_report_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const tools = [
    {
      name: "Profit Analysis Engine",
      badge: "Core Suite",
      featured: true,
      comingSoon: false,
      accent: "orange",
      icon: <ChartBarIcon className="w-6 h-6" />,
      desc: "Upload Amazon Order & Settlement CSVs with SKU purchase costs to generate your complete P&L report.",
      cta: "Launch Upload Wizard",
      action: () => openProfitAnalysis(0),
    },
    {
      name: "Amazon Profit Calculator",
      badge: "Instant Simulator",
      featured: true,
      comingSoon: false,
      accent: "orange",
      icon: <CalculatorIcon className="w-6 h-6" />,
      desc: "Simulate referral commissions, weight-based shipping slabs, GST, ROI, and break-even price per unit.",
      cta: "Open Fee Calculator",
      action: () => navigate("/profit-calculator"),
    },
    {
      name: "ProductIQ Research",
      badge: "Product Validation",
      featured: true,
      comingSoon: false,
      accent: "orange",
      icon: <SparklesIcon className="w-6 h-6" />,
      desc: "Discover products, run market and competitor research, validate with the 8-point Acid Test, score opportunities, and compare suppliers.",
      cta: "Open ProductIQ",
      action: () => navigate("/productiq"),
    },
    {
      name: "RITRON AI Agent",
      badge: "AI Intelligence",
      featured: true,
      comingSoon: false,
      accent: "orange",
      icon: <BoltIcon className="w-6 h-6" />,
      desc: "Ask text or voice questions on your uploaded P&L reports and ProductIQ data for instant comparisons, charts, and recommendations.",
      cta: "Launch RITRON AI",
      action: () => navigate("/ritron"),
    },
    {
      name: "Seller Hub",
      badge: "Community & News",
      featured: true,
      comingSoon: false,
      accent: "orange",
      icon: <SparklesIcon className="w-6 h-6" />,
      desc: "Connect with verified Amazon sellers, discuss PPC & FBA tactics, vote in polls, and track verified marketplace updates with AI summaries.",
      cta: "Open Seller Hub",
      action: () => navigate("/seller-hub"),
    },
    {
      name: "SKU Performance Audit",
      badge: "SKU Intelligence",
      featured: false,
      comingSoon: true,
      accent: "slate",
      icon: <CubeSkuIcon className="w-6 h-6" />,
      desc: "Identify winning SKUs, high-return items, and negative-margin products inside a dedicated SKU catalog studio.",
      cta: "Coming Soon • View Roadmap",
      highlights: [
        "Automated winner vs. loss-making SKU ranking table",
        "Historical return rate & courier damage trend tracking per ASIN/SKU",
        "One-click restock & price optimization recommendations",
      ],
    },
    {
      name: "Revenue & Bank Settlements",
      badge: "Payout Tracking",
      featured: false,
      comingSoon: true,
      accent: "slate",
      icon: <TrendUpIcon className="w-6 h-6" />,
      desc: "Audit gross revenue against net settlement payouts and verify bank transfers across settlement cycles.",
      cta: "Coming Soon • View Roadmap",
      highlights: [
        "Automated order-to-payout UTR bank transfer matching",
        "Unsettled & pending reserve balance aging tracker",
        "Instant discrepancy claim sheet generator for Seller Support",
      ],
    },
    {
      name: "Expense & Hidden Fee Tracker",
      badge: "Fee Radar",
      featured: false,
      comingSoon: true,
      accent: "slate",
      icon: <WalletFeeIcon className="w-6 h-6" />,
      desc: "Uncover Cost of Advertising (PPC), FBA Inbound Pickup fees, and Removal Order return deductions.",
      cta: "Coming Soon • View Roadmap",
      highlights: [
        "Real-time TACoS & ACOS advertising impact on net margin",
        "Overcharged weight-slab & FBA storage fee detector",
        "Automated monthly marketplace fee leak audit alerts",
      ],
    },
    {
      name: "Returns & Fulfillment Split",
      badge: "Returns Guard",
      featured: false,
      comingSoon: true,
      accent: "slate",
      icon: <ReturnBoxIcon className="w-6 h-6" />,
      desc: "Analyze Easy Ship vs FBA vs Self Ship order volume and quantify Courier vs Customer Return losses.",
      cta: "Coming Soon • View Roadmap",
      highlights: [
        "Courier return vs. customer return loss comparison matrix",
        "Easy Ship, FBA & Self Ship fulfillment margin benchmarking",
        "Damaged inventory reimbursement tracker",
      ],
    },
  ];

  const wizardSteps = [
    { id: 1, title: "Order Report", sub: "Upload CSV / TXT" },
    { id: 2, title: "Settlement CSV", sub: "Payout Sheet" },
    { id: 3, title: "SKU Unit Costs", sub: "COGS Entry" },
    { id: 4, title: "Profit P&L", sub: "Full Audit" },
  ];

  const isInsideTool = selectedTool === "profit-analysis" || step > 0;

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_rgba(251,146,60,0.10),_transparent_45%),linear-gradient(to_bottom_right,_#FAF8F5,_#F6F3ED)]">
      <DashboardNavbar />
      <ComingSoonModal
        module={comingSoonTool}
        onClose={() => setComingSoonTool(null)}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-7">
        {/* BREADCRUMB / QUICK SWITCH BAR WHEN INSIDE A TOOL OR STEP */}
        {isInsideTool && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200/80 bg-white/90 px-4 py-3 shadow-sm">
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <button
                onClick={backToWorkspace}
                className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-orange-600 transition"
              >
                <ArrowLeftIcon className="w-3.5 h-3.5" />
                <span>Seller Workspace</span>
              </button>
              <span className="text-slate-300">/</span>
              <button
                onClick={() => openProfitAnalysis(0)}
                className={`font-medium transition ${
                  step === 0
                    ? "text-orange-600"
                    : "text-slate-600 hover:text-orange-600"
                }`}
              >
                Profit Analysis
              </button>
              {step > 0 && (
                <>
                  <span className="text-slate-300">/</span>
                  <span className="rounded-lg bg-orange-50 border border-orange-200/70 px-2.5 py-0.5 text-xs font-medium text-orange-700">
                    Step {step}: {wizardSteps[step - 1]?.title}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate("/profit-calculator")}
                className="rounded-xl border border-orange-200/80 bg-orange-50/50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-orange-300 hover:text-orange-700 transition"
              >
                Fee Calculator
              </button>
              <button
                onClick={backToWorkspace}
                className="rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-orange-600 transition"
              >
                All Workspace Tools
              </button>
            </div>
          </div>
        )}

        {/* TOP PRO TRIAL BANNER (ONLY ON MAIN WORKSPACE OVERVIEW) */}
        {!isInsideTool && (
          <div className="relative overflow-hidden rounded-2xl border border-orange-300/60 bg-gradient-to-r from-orange-500/12 via-amber-500/8 to-orange-100/60 px-5 py-3.5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-sm shadow-orange-500/25">
                  <BoltIcon className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-xs sm:text-sm font-medium text-slate-900">
                    {accessInfo?.planName || "Pro Seller Trial"} —{" "}
                    <span className="text-orange-700 font-semibold">
                      {accessInfo?.remainingDays === -1
                        ? "Unlimited Admin Access"
                        : accessInfo?.freeAccessActive
                        ? `${accessInfo.remainingDays} day${accessInfo.remainingDays === 1 ? "" : "s"} (${accessInfo.remainingHours}h) remaining`
                        : "Free Trial Active"}
                    </span>
                  </p>
                  <p className="text-xs font-normal text-slate-600">
                    Unlimited Amazon CSV reconciliations, SKU margin audits &amp; CSV report exports unlocked.
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate("/pricing")}
                className="btn-shimmer inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-4 py-2 text-xs font-medium text-white shadow-sm shadow-orange-500/20 hover:from-orange-700 hover:to-amber-600"
              >
                <span>Upgrade Plan</span>
                <ArrowRightIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ALIGNED COMMAND CENTER HERO BANNER */}
        {!isInsideTool && (
          <section id="overview" className="saas-warm-panel p-6 sm:p-8">
            <div className="relative z-10 grid gap-6 lg:grid-cols-[1.28fr_0.72fr] lg:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-orange-300/70 bg-white/90 px-3.5 py-1 text-xs font-medium text-orange-800 shadow-sm">
                  <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                  Seller Command Center
                </div>
                <h1 className="mt-3.5 text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-900">
                  Welcome back,{" "}
                  <span className="bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-transparent capitalize">
                    {userName}
                  </span>
                </h1>
                <p className="mt-2.5 max-w-2xl text-sm sm:text-base font-normal text-slate-600 leading-relaxed">
                  Upload your Amazon Order &amp; Settlement reports to uncover{" "}
                  <span className="font-medium text-slate-800">
                    net profit, hidden marketplace fees, SKU return losses, and settlement mismatches
                  </span>{" "}
                  in seconds.
                </p>

                {/* Security & Format Trust Pills */}
                <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-700">
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200/80 bg-white/85 px-3 py-1.5 shadow-sm">
                    <ShieldCheckIcon className="w-4 h-4 text-orange-500" />
                    Encrypted Local Processing
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200/80 bg-white/85 px-3 py-1.5 shadow-sm">
                    <DocumentCsvIcon className="w-4 h-4 text-orange-500" />
                    Supports Amazon CSV &amp; TXT
                  </span>
                </div>
              </div>

              {/* 4-Step Interactive Reconciliation Widget */}
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-5 text-white shadow-xl ring-1 ring-white/10">
                <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-orange-500/20 blur-xl" />
                <div className="relative flex items-center justify-between mb-3.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-orange-300">
                    4-Step Profit Workflow
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Ready
                  </span>
                </div>

                <div className="relative grid grid-cols-4 gap-2 text-center">
                  {wizardSteps.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => openProfitAnalysis(1)}
                      className={`rounded-2xl p-2.5 border transition text-center ${
                        s.id === 1
                          ? "bg-gradient-to-b from-orange-500 to-amber-500 text-white border-orange-400 shadow-md shadow-orange-500/25"
                          : "bg-white/[0.06] border-white/10 text-slate-200 hover:bg-white/[0.12]"
                      }`}
                    >
                      <div
                        className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          s.id === 1
                            ? "bg-white/25 text-white"
                            : "bg-white/10 text-orange-300"
                        }`}
                      >
                        {s.id}
                      </div>
                      <p className="mt-1.5 text-[11px] font-semibold truncate">
                        {s.title.split(" ")[0]}
                      </p>
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => openProfitAnalysis(1)}
                  className="btn-shimmer relative mt-4 w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 py-3 text-xs font-bold text-white shadow-lg shadow-orange-500/25 hover:from-orange-600 hover:to-amber-600 transition"
                >
                  <span>Start Profit Analysis Wizard</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ERROR ALERT */}
        {message && (
          <div className="flex items-center justify-between rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-sm font-medium text-red-700 shadow-sm">
            <span>{message}</span>
            <button
              onClick={() => setMessage("")}
              className="ml-4 rounded-lg px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-100"
            >
              ✕
            </button>
          </div>
        )}

        {/* STEP 0: 6 SELLER INTELLIGENCE MODULES GRID */}
        {step === 0 && !selectedTool && (
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
                  Seller Intelligence Suite
                </h2>
                <p className="text-xs sm:text-sm font-normal text-slate-600 mt-0.5">
                  Select a module to reconcile settlements, calculate unit margins, or audit SKU performance
                </p>
              </div>
              <span className="text-xs font-medium text-orange-700">
                3 Active Tools • 4 Upcoming Modules
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {tools.map((t) => {
                const isActive = t.featured && !t.comingSoon;
                return (
                <div
                  key={t.name}
                  onClick={() => (t.comingSoon ? setComingSoonTool(t) : t.action())}
                  className={`group relative overflow-hidden rounded-3xl p-6 cursor-pointer transition-all duration-300 ${
                    isActive
                      ? "border border-orange-200/90 bg-white shadow-[0_12px_36px_rgba(15,23,42,0.06)] hover:-translate-y-1 hover:border-orange-300 hover:shadow-[0_20px_44px_rgba(234,88,12,0.12)]"
                      : "border border-slate-200/90 bg-white/95 shadow-[0_6px_24px_rgba(15,23,42,0.03)] hover:-translate-y-0.5 hover:border-orange-200"
                  }`}
                >
                  {isActive && (
                    <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-orange-500 to-amber-400" />
                  )}
                  <div className="relative z-10 flex flex-col h-full justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={`icon-badge flex h-12 w-12 items-center justify-center rounded-2xl p-3 shadow-md transition-transform duration-300 group-hover:scale-105 ${
                            t.comingSoon || t.accent === "slate"
                              ? "bg-gradient-to-br from-slate-950 to-slate-800 text-orange-400"
                              : "bg-gradient-to-br from-orange-500 via-orange-600 to-amber-500 text-white shadow-orange-500/25"
                          }`}
                        >
                          {t.icon}
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {t.comingSoon ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-300/80">
                              <ClockIcon className="w-3.5 h-3.5 text-amber-600" />
                              Coming Soon
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-300/80">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                              Active Tool
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                            {t.badge}
                          </span>
                        </div>
                      </div>

                      <h3 className="mt-5 text-lg font-extrabold tracking-tight text-slate-900 group-hover:text-orange-600 transition-colors">
                        {t.name}
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm font-normal leading-relaxed text-slate-600">
                        {t.desc}
                      </p>
                    </div>

                    {t.comingSoon ? (
                      <div className="inner-action-box mt-6 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-600 group-hover:border-orange-200 group-hover:bg-orange-50/50 transition">
                        <span className="inline-flex items-center gap-1.5">
                          <ClockIcon className="w-3.5 h-3.5 text-amber-600" />
                          <span>{t.cta}</span>
                        </span>
                        <span className="card-arrow text-sm text-slate-400">→</span>
                      </div>
                    ) : (
                      <div className="mt-6 rounded-2xl bg-slate-950 px-4 py-3 flex items-center justify-between text-xs font-bold text-white shadow-sm group-hover:bg-gradient-to-r group-hover:from-orange-500 group-hover:to-amber-500 transition-all">
                        <span>{t.cta}</span>
                        <span className="card-arrow text-sm">→</span>
                      </div>
                    )}
                  </div>
                </div>
                );
              })}
            </div>
          </section>
        )}

        {/* PROFIT ANALYSIS INTRO CARD (WHEN SELECTED AT STEP 0) */}
        {selectedTool === "profit-analysis" && step === 0 && (
          <section className="max-w-4xl mx-auto rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
            <div className="space-y-6">
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 sm:p-8 text-white shadow-xl ring-1 ring-white/10">
                <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-orange-500/20 blur-2xl" />
                <span className="relative inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3 py-1 text-xs font-semibold text-orange-300 ring-1 ring-orange-400/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-orange-400"></span>
                  Profit Analysis Engine
                </span>
                <h2 className="relative mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  Upload your Amazon reports and unlock accurate seller profit insights
                </h2>
                <p className="relative mt-2.5 text-sm sm:text-base font-normal text-slate-300 leading-relaxed">
                  Reconcile your Amazon Order CSV/TXT and Settlement CSV with SKU purchase costs to view exact gross sales, Amazon fee deductions, courier/customer return losses, and net SKU profit.
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="saas-inner-card p-6">
                  <div className="relative z-10">
                    <p className="text-base font-semibold text-slate-900">
                      What you need to upload
                    </p>
                    <ul className="mt-3.5 space-y-2.5 text-xs sm:text-sm font-normal text-slate-700">
                      <li className="flex items-center gap-2.5">
                        <CheckCircleIcon className="w-4 h-4 text-orange-500 shrink-0" />
                        <span>Amazon Order Report (.csv or .txt)</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <CheckCircleIcon className="w-4 h-4 text-orange-500 shrink-0" />
                        <span>Amazon Settlement / Payment Report (.csv)</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <CheckCircleIcon className="w-4 h-4 text-orange-500 shrink-0" />
                        <span>Unit Cost Price (COGS) per detected SKU</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="saas-inner-card saas-inner-card-featured p-6">
                  <div className="relative z-10">
                    <p className="text-base font-semibold text-slate-900">
                      What your P&amp;L report includes
                    </p>
                    <ul className="mt-3.5 space-y-2.5 text-xs sm:text-sm font-normal text-slate-800">
                      <li className="flex items-center gap-2.5">
                        <CheckCircleIcon className="w-4 h-4 text-orange-600 shrink-0" />
                        <span>Net Profit, Margin %, and Bank Transfers</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <CheckCircleIcon className="w-4 h-4 text-orange-600 shrink-0" />
                        <span>PPC Advertising, FBA Pickup &amp; Removal Fees</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <CheckCircleIcon className="w-4 h-4 text-orange-600 shrink-0" />
                        <span>SKU-level Profit Table with 1-Click CSV Export</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-2">
                <button
                  onClick={backToWorkspace}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-white px-5 py-3 text-xs sm:text-sm font-medium text-slate-700 hover:bg-orange-50"
                >
                  <ArrowLeftIcon className="w-4 h-4" />
                  <span>Back to All Workspace Tools</span>
                </button>
                <button
                  onClick={() => setStep(1)}
                  className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 px-6 py-3.5 text-xs sm:text-sm font-medium text-white shadow-lg shadow-orange-500/20 hover:from-orange-600 hover:to-amber-600"
                >
                  <span>Begin Step 1: Upload Order Report</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* WIZARD PROGRESS STEPPER BAR (STEPS 1 TO 3) */}
        {step >= 1 && step <= 3 && (
          <div className="rounded-3xl border border-orange-200/80 bg-white/90 p-4 sm:p-5 shadow-sm">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {wizardSteps.map((ws) => {
                const active = step === ws.id;
                const done = step > ws.id;
                return (
                  <button
                    key={ws.id}
                    type="button"
                    disabled={ws.id > step}
                    onClick={() => ws.id < step && setStep(ws.id)}
                    className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                      active
                        ? "border-orange-400 bg-gradient-to-r from-orange-50 to-amber-50/70"
                        : done
                        ? "border-orange-200 bg-orange-50/40 cursor-pointer hover:bg-orange-50"
                        : "border-slate-200/70 bg-slate-50/60 opacity-60 cursor-not-allowed"
                    }`}
                  >
                    <span
                      className={`font-mono-num flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-semibold ${
                        active
                          ? "bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-sm"
                          : done
                          ? "bg-orange-500 text-white"
                          : "bg-white border border-slate-200 text-slate-600"
                      }`}
                    >
                      {done ? "✓" : `0${ws.id}`}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {ws.title}
                      </p>
                      <p className="text-[11px] font-normal text-slate-500 truncate">
                        {ws.sub}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 1: ORDER SHEET UPLOAD */}
        {step === 1 && (
          <section id="upload" className="saas-warm-panel max-w-3xl mx-auto p-6 sm:p-8">
            <div className="relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-orange-200/60">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-orange-300">
                    Step 1 of 4 • Order Report
                  </span>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-900">
                    Upload Amazon Order Sheet (.xlsx, .csv, .txt)
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm font-normal text-slate-600">
                    Provide your Amazon Order report file (Excel .xlsx, .xls, .csv, or .txt, max 25MB)
                  </p>
                </div>
                <button
                  onClick={backToWorkspace}
                  className="self-start inline-flex items-center gap-1.5 rounded-xl bg-white border border-orange-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-orange-50"
                >
                  <ArrowLeftIcon className="w-3.5 h-3.5" />
                  <span>Back to Workspace</span>
                </button>
              </div>

              <label
                htmlFor="order-file-input"
                className="mt-6 block group cursor-pointer rounded-3xl border-2 border-dashed border-orange-300 bg-white/85 p-10 text-center transition hover:border-orange-500 hover:bg-white"
              >
                <input
                  id="order-file-input"
                  type="file"
                  accept=".csv,.txt,.xlsx,.xls"
                  onChange={(e) => setOrderFile(e.target.files[0])}
                  className="hidden"
                />
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/20 transition group-hover:scale-105">
                  <CloudUploadIcon className="w-8 h-8" />
                </div>
                <p className="mt-4 text-base font-semibold text-slate-900">
                  {orderFile
                    ? orderFile.name
                    : "Click to select your Amazon Order Report (.xlsx, .csv, .txt)"}
                </p>
                <p className="mt-1 text-xs font-normal text-slate-500">
                  {orderFile
                    ? `Selected file size: ${(orderFile.size / 1024).toFixed(1)} KB`
                    : "Supports Amazon Order Report Excel (.xlsx, .xls), CSV, or Tab-delimited TXT • Max 25MB"}
                </p>
                <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-medium text-orange-700">
                  <DocumentCsvIcon className="w-4 h-4" />
                  <span>
                    {orderFile ? "Change Selected File" : "Browse Order File (.xlsx, .csv, .txt)"}
                  </span>
                </div>
              </label>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="text-xs font-normal text-slate-600">
                  Order quantities, dates &amp; item prices are extracted automatically.
                </p>
                <button
                  onClick={handleOrderUpload}
                  disabled={!orderFile || loading}
                  className="btn-shimmer inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 px-6 py-3 text-xs sm:text-sm font-medium text-white shadow-md shadow-orange-500/20 disabled:opacity-50"
                >
                  <span>
                    {loading
                      ? "Uploading Orders…"
                      : "Upload & Continue to Settlement"}
                  </span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* STEP 2: SETTLEMENT SHEET UPLOAD */}
        {step === 2 && (
          <section className="saas-warm-panel max-w-3xl mx-auto p-6 sm:p-8">
            <div className="relative z-10 space-y-6">
              {orderSummary && (
                <div className="rounded-2xl border border-orange-300/70 bg-white/90 p-4 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-orange-800">
                      <CheckCircleIcon className="w-4 h-4 text-orange-500" />
                      Order Sheet Verified
                    </span>
                    {orderSummary.fileName && (
                      <span className="font-mono-num rounded-lg bg-orange-100/80 px-2.5 py-0.5 text-xs font-medium text-orange-800">
                        {orderSummary.fileName}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
                    <div className="rounded-xl bg-orange-50/70 border border-orange-200/60 p-3">
                      <p className="text-xs font-normal text-slate-500">
                        Total Orders
                      </p>
                      <p className="font-mono-num mt-0.5 text-lg font-semibold text-slate-900">
                        {orderSummary.totalOrders ?? 0}
                      </p>
                    </div>
                    <div className="rounded-xl bg-orange-50/70 border border-orange-200/60 p-3">
                      <p className="text-xs font-normal text-slate-500">
                        Gross Order Sales
                      </p>
                      <p className="font-mono-num mt-0.5 text-lg font-semibold text-orange-700">
                        {formatCurrency(orderSummary.totalSales)}
                      </p>
                    </div>
                    <div className="col-span-2 sm:col-span-1 rounded-xl bg-orange-50/70 border border-orange-200/60 p-3">
                      <p className="text-xs font-normal text-slate-500">
                        Unique SKUs
                      </p>
                      <p className="font-mono-num mt-0.5 text-lg font-semibold text-slate-900">
                        {orderSummary.uniqueSkus ?? "Detected"}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-orange-200/60">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-orange-300">
                    Step 2 of 4 • Settlement Report
                  </span>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-900">
                    Upload Amazon Settlement Sheet (.xlsx, .csv, .txt)
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm font-normal text-slate-600">
                    Provide your Amazon Payment / Settlement report (Excel .xlsx, .xls, .csv, or .txt, max 25MB)
                  </p>
                </div>
                <button
                  onClick={() => setStep(1)}
                  className="self-start inline-flex items-center gap-1.5 rounded-xl bg-white border border-orange-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-orange-50"
                >
                  <ArrowLeftIcon className="w-3.5 h-3.5" />
                  <span>Back to Step 1</span>
                </button>
              </div>

              <label
                htmlFor="settlement-file-input"
                className="block group cursor-pointer rounded-3xl border-2 border-dashed border-orange-300 bg-white/85 p-10 text-center transition hover:border-orange-500 hover:bg-white"
              >
                <input
                  id="settlement-file-input"
                  type="file"
                  accept=".csv,.txt,.xlsx,.xls"
                  onChange={(e) => setPaymentFile(e.target.files[0])}
                  className="hidden"
                />
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/20 transition group-hover:scale-105">
                  <CloudUploadIcon className="w-8 h-8" />
                </div>
                <p className="mt-4 text-base font-semibold text-slate-900">
                  {paymentFile
                    ? paymentFile.name
                    : "Click to select your Settlement / Payment Report (.xlsx, .csv, .txt)"}
                </p>
                <p className="mt-1 text-xs font-normal text-slate-500">
                  {paymentFile
                    ? `Selected file size: ${(paymentFile.size / 1024).toFixed(1)} KB`
                    : "Supports Amazon Date Range / Settlement Excel (.xlsx, .xls) or CSV • Max 25MB"}
                </p>
                <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-medium text-orange-700">
                  <DocumentCsvIcon className="w-4 h-4" />
                  <span>
                    {paymentFile
                      ? "Change Settlement File"
                      : "Browse Settlement File (.xlsx, .csv, .txt)"}
                  </span>
                </div>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="text-xs font-normal text-slate-600">
                  Automatically detects unique SKUs and pre-fills saved unit costs.
                </p>
                <button
                  onClick={handlePaymentUpload}
                  disabled={!paymentFile || loading}
                  className="btn-shimmer inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 px-6 py-3 text-xs sm:text-sm font-medium text-white shadow-md shadow-orange-500/20 disabled:opacity-50"
                >
                  <span>
                    {loading
                      ? "Processing Settlement…"
                      : "Process & Enter SKU Costs"}
                  </span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* STEP 3: SKU COST MANAGEMENT */}
        {step === 3 && (
          <section className="saas-warm-panel max-w-4xl mx-auto p-6 sm:p-8">
            <div className="relative z-10 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-orange-200/60">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-orange-300">
                    Step 3 of 4 • SKU Cost Inputs
                  </span>
                  <h2 className="mt-2 text-2xl font-bold text-slate-900 tracking-tight">
                    Enter Purchase Cost (COGS) per SKU
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600">
                    Provide unit manufacturing or landing cost for each product to calculate true net profit and ROI
                  </p>
                </div>
                <span className="self-start sm:self-center rounded-full border border-orange-300 bg-white px-4 py-1.5 text-xs font-bold text-orange-800 shadow-xs">
                  {skus.length} Unique SKUs Detected
                </span>
              </div>

              {/* Quick Bulk Action Bar */}
              <div className="p-3.5 rounded-xl bg-orange-50/70 border border-orange-200/70 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-700">Quick Fill:</span>
                  <div className="flex items-center rounded-lg border border-orange-200 bg-white overflow-hidden shadow-2xs">
                    <span className="px-2.5 text-orange-600 font-bold bg-orange-50/80 border-r border-orange-100 py-1">
                      ₹
                    </span>
                    <input
                      type="number"
                      placeholder="e.g. 150"
                      value={bulkCost}
                      onChange={(e) => setBulkCost(e.target.value)}
                      className="w-24 px-2 py-1 text-xs font-medium text-slate-800 outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!bulkCost) return;
                      const updated = { ...skuCosts };
                      skus.forEach((s) => {
                        if (!updated[s] || Number(updated[s]) === 0) {
                          updated[s] = bulkCost;
                        }
                      });
                      setSkuCosts(updated);
                    }}
                    className="px-3 py-1 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-semibold shadow-2xs transition-colors cursor-pointer"
                  >
                    Apply to Empty
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const cleared = {};
                    skus.forEach((s) => {
                      cleared[s] = "";
                    });
                    setSkuCosts(cleared);
                  }}
                  className="text-slate-500 hover:text-rose-600 font-medium underline transition-colors cursor-pointer"
                >
                  Clear All
                </button>
              </div>

              {/* SKU List Cards */}
              <div className="rounded-2xl border border-orange-200/80 bg-white shadow-xs divide-y divide-slate-100 overflow-hidden">
                {skus.length > 0 ? (
                  skus.map((sku, idx) => {
                    const meta = skuMetadata.find((m) => m.sku === sku);
                    const prodName = meta?.productName || "Product " + sku;
                    const asin = meta?.asin;
                    const ordersCount = meta?.orderCount;

                    return (
                      <div
                        key={sku}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:px-6 sm:py-4 hover:bg-orange-50/40 transition-colors"
                      >
                        {/* Left: Index + SKU info + Product title + ASIN */}
                        <div className="flex items-start gap-3.5 min-w-0 flex-1">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-xs font-bold text-orange-800 mt-0.5">
                            {idx + 1}
                          </span>
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-slate-900 tracking-tight">
                                {sku}
                              </span>
                              {asin && asin !== "N/A" && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-100/80 text-orange-700 border border-orange-200/60">
                                  ASIN: {asin}
                                </span>
                              )}
                              {ordersCount !== undefined && ordersCount > 0 && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                                  {ordersCount} Orders
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 line-clamp-1 leading-snug">
                              {prodName}
                            </p>
                          </div>
                        </div>

                        {/* Right: Modern Prefix Input Group */}
                        <div className="shrink-0 w-full sm:w-52">
                          <div className="flex items-center rounded-xl border border-orange-200 bg-white shadow-2xs focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-500/20 transition-all overflow-hidden">
                            <span className="flex items-center justify-center px-3.5 text-xs font-bold text-orange-600 bg-orange-50/70 border-r border-orange-100 py-2.5 select-none">
                              ₹
                            </span>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={skuCosts[sku] ?? ""}
                              onChange={(e) =>
                                setSkuCosts({ ...skuCosts, [sku]: e.target.value })
                              }
                              placeholder="0.00"
                              className="w-full bg-transparent px-3.5 py-2 text-sm font-semibold text-slate-900 outline-none placeholder:text-slate-300"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-10 text-center text-sm font-normal text-slate-500">
                    No SKUs detected in uploaded files. Please verify your Order &amp; Settlement sheets.
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-orange-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-orange-50 cursor-pointer"
                >
                  <ArrowLeftIcon className="w-3.5 h-3.5" />
                  <span>Back to Step 2</span>
                </button>
                <button
                  onClick={handleSkuCostSubmit}
                  disabled={loading}
                  className="btn-shimmer inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 px-7 py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-orange-500/20 disabled:opacity-50 cursor-pointer"
                >
                  <span>
                    {loading
                      ? "Generating P&L Report…"
                      : "Generate Final Profit Report"}
                  </span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* STEP 4: DETAILED PROFIT REPORT */}
        {step === 4 && reportData && (
          <section id="reports">
            <DetailedProfitReport
              reportData={reportData}
              orderFileName={orderFile?.name || orderSummary?.fileName}
              settlementFileName={paymentFile?.name}
              downloadReport={downloadReport}
              onStartOver={() => {
                setOrderFile(null);
                setOrderSummary(null);
                setPaymentFile(null);
                setReportData(null);
                setSkus([]);
                setSkuCosts({});
                backToWorkspace();
              }}
            />
          </section>
        )}

        {/* WORKSPACE SETTINGS / FOOTER CARD */}
        {!isInsideTool && (
          <section id="settings" className="saas-inner-card p-6 sm:p-7">
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Seller Workspace &amp; Data Privacy
                </h3>
                <p className="mt-1 text-xs sm:text-sm font-normal text-slate-600">
                  Your Amazon Order, Settlement, and SKU cost records are stored in your local workspace database for instant re-calculation.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={() => navigate("/profit-calculator")}
                  className="rounded-xl border border-orange-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:border-orange-400 hover:text-orange-600"
                >
                  Unit Fee Calculator
                </button>
                <button
                  onClick={() => navigate("/pricing")}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-orange-600"
                >
                  View Subscription Plans
                </button>
              </div>
            </div>
          </section>
        )}

        {/* FOOTER */}
        <footer className="pt-6 pb-8 text-center text-xs font-normal text-slate-500">
          Engineered by{" "}
          <a
            href="https://www.ritman.tech/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-orange-700 hover:underline"
          >
            Ritman Digital
          </a>{" "}
          • Backed by{" "}
          <a
            href="https://www.omniqorpltd.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-orange-700 hover:underline"
          >
            OMNIQOR Private Limited
          </a>{" "}
          • © 2026 Ecom Analytics
        </footer>
      </main>
    </div>
  );
}



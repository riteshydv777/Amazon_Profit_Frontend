import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import ProductIqLayout from "../components/ProductIqLayout";
import ResearchStatusBadge from "../components/ResearchStatusBadge";
import DataSourceLabel from "../components/DataSourceLabel";
import CompetitorTable from "../components/CompetitorTable";
import KeywordTable from "../components/KeywordTable";
import AcidTestChecklist from "../components/AcidTestChecklist";
import SupplierComparison from "../components/SupplierComparison";
import ProfitabilitySummary from "../components/ProfitabilitySummary";
import ProductScoreCard from "../components/ProductScoreCard";
import ProductIntelligenceOverview from "../components/ProductIntelligenceOverview";
import ReviewAndDiffPanel from "../components/ReviewAndDiffPanel";
import {
  addCompetitor,
  addNote,
  addProductKeyword,
  addSupplier,
  analyzeProductIntelligence,
  calculateOpportunityScore,
  deleteCompetitor,
  deleteNote,
  deleteProduct,
  deleteSupplier,
  downloadReportFile,
  duplicateProduct,
  generateProductReport,
  getAcidTestHistory,
  getCompetitors,
  getDecisionHistory,
  getHistory,
  getLatestAcidTest,
  getLatestScore,
  getMarketResearch,
  getNotes,
  getProduct,
  getProductIntelligence,
  getProductKeywords,
  getProductProfitability,
  getSuppliers,
  importCompetitors,
  importKeywords,
  importMarketResearch,
  listReports,
  pasteCompetitors,
  pasteKeywords,
  recordDecision,
  runAcidTest,
  saveMarketResearch,
  toggleKeywordVault,
  unlinkProductKeyword,
  updateProduct,
  updateSupplier,
} from "../services/productIqApi";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  downloadCsvTemplate,
  extractAmazonUrlInfo,
  formatDateTime,
} from "../utils/productIqHelpers";

const TABS = [
  { id: "overview", label: "Intelligence Overview" },
  { id: "market", label: "Market Research" },
  { id: "competitors", label: "Competitors" },
  { id: "reviews", label: "Reviews & Differentiation" },
  { id: "keywords", label: "Keywords" },
  { id: "acid-test", label: "Acid Test" },
  { id: "suppliers", label: "Suppliers" },
  { id: "profitability", label: "Profitability & Pricing" },
  { id: "reports", label: "Executive Reports" },
  { id: "notes", label: "Notes & History" },
];

export default function ProductDetailPage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const activeTab = searchParams.get("tab") || "overview";
  const setTab = (t) => setSearchParams({ tab: t });

  const [product, setProduct] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [marketData, setMarketData] = useState(null);
  const [mrForm, setMrForm] = useState({
    estimatedMonthlyDemand: "",
    demandTrend: "GROWING",
    marketGrowthPct: "",
    seasonality: "",
    marketCompetition: "MEDIUM",
    averageCompetitorPrice: "",
    averageCompetitorRating: "",
    averageCompetitorReviews: "",
    dataSource: "Amazon Product Opportunity Explorer",
    collectionDate: new Date().toISOString().slice(0, 10),
    researchNotes: "",
  });

  const [compData, setCompData] = useState({ competitors: [], summary: null });
  const [compForm, setCompForm] = useState({
    competitorAsin: "",
    productName: "",
    brand: "",
    sellingPrice: "",
    rating: "",
    reviewCount: "",
    estimatedMonthlySales: "",
    dataSource: "Manual BSR Estimate",
    productUrl: "",
    notes: "",
  });

  const [keywords, setKeywords] = useState([]);
  const [kwForm, setKwForm] = useState({
    keywordText: "",
    searchVolume: "",
    marketplaceSpecificVolume: false,
    keywordType: "PRIMARY",
    competition: "MEDIUM",
    cpc: "",
    cpr: "",
    trend: "Stable",
    dataSource: "Amazon Product Opportunity Explorer",
    inVault: true,
  });

  const [acidLatest, setAcidLatest] = useState(null);
  const [acidHistory, setAcidHistory] = useState([]);

  const [supData, setSupData] = useState({ suppliers: [], recommendedSupplier: null, recommendationNote: "" });
  const [supForm, setSupForm] = useState({
    supplierName: "",
    companyName: "",
    contactPerson: "",
    phone: "",
    email: "",
    location: "",
    productCost: "",
    moq: "",
    shippingCost: "",
    packagingCost: "",
    sampleCost: "",
    leadTimeDays: "",
    paymentTerms: "",
    qualityStatus: "PENDING",
    qualityRating: 7,
    selectedPrimary: false,
    notes: "",
  });

  const [profitability, setProfitability] = useState(null);
  const [profitOverrides, setProfitOverrides] = useState({
    customCogs: "",
    customShipping: "",
    customPackaging: "",
    customAds: "",
  });

  const [score, setScore] = useState(null);
  const [decisions, setDecisions] = useState([]);
  const [decisionForm, setDecisionForm] = useState({
    finalDecision: "REVIEW",
    reason: "",
    overrideExplanation: "",
  });

  const [notes, setNotes] = useState([]);
  const [noteForm, setNoteForm] = useState({ title: "", content: "" });
  const [history, setHistory] = useState([]);
  const [reports, setReports] = useState([]);
  const [compPasteText, setCompPasteText] = useState("");
  const [kwPasteText, setKwPasteText] = useState("");
  const [intelligence, setIntelligence] = useState(null);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4500);
  };

  const loadCore = useCallback(async () => {
    const p = await getProduct(id);
    setProduct(p);
    setEditForm({
      ...p,
      sellingPrice: p.sellingPrice ?? "",
      weightGrams: p.weightGrams ?? "",
      targetMarginPct: p.targetMarginPct ?? "30",
      targetPriceMin: p.targetPriceMin ?? "",
      targetPriceMax: p.targetPriceMax ?? "",
      packagingCost: p.packagingCost ?? "",
      adsCost: p.adsCost ?? "",
      monthlyTargetUnits: p.monthlyTargetUnits ?? 100,
    });
  }, [id]);

  const loadAllSections = useCallback(async () => {
    const [mr, comp, kws, acid, acidHist, sups, prof, sc, decs, nts, hist, reps, intel] =
      await Promise.all([
        getMarketResearch(id),
        getCompetitors(id),
        getProductKeywords(id),
        getLatestAcidTest(id),
        getAcidTestHistory(id),
        getSuppliers(id),
        getProductProfitability(id),
        getLatestScore(id),
        getDecisionHistory(id),
        getNotes(id),
        getHistory(id),
        listReports(),
        getProductIntelligence(id),
      ]);
    setMarketData(mr);
    setCompData(comp);
    setKeywords(kws);
    setAcidLatest(acid);
    setAcidHistory(acidHist || []);
    setSupData(sups);
    setProfitability(prof);
    setScore(sc);
    if (sc?.recommendation) {
      setDecisionForm((df) => ({ ...df, finalDecision: sc.recommendation }));
    }
    setDecisions(decs || []);
    setNotes(nts || []);
    setHistory(hist || []);
    setReports((reps || []).filter((r) => String(r.productId) === String(id)));
    setIntelligence(intel || comp?.intelligenceSummary || null);
  }, [id]);

  useEffect(() => {
    Promise.all([loadCore(), loadAllSections()]).catch((err) => {
      notify("error", err.response?.data?.message || "Failed to load product workspace");
    });
  }, [loadCore, loadAllSections]);

  const refreshAfterMutation = async (msg) => {
    await Promise.all([loadCore(), loadAllSections()]);
    if (msg) notify("success", msg);
  };

  // Handlers
  const handleSaveOverview = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await updateProduct(id, {
        ...editForm,
        sellingPrice: editForm.sellingPrice !== "" ? Number(editForm.sellingPrice) : null,
        weightGrams: editForm.weightGrams !== "" ? Number(editForm.weightGrams) : null,
        targetMarginPct: editForm.targetMarginPct !== "" ? Number(editForm.targetMarginPct) : null,
        targetPriceMin: editForm.targetPriceMin !== "" ? Number(editForm.targetPriceMin) : null,
        targetPriceMax: editForm.targetPriceMax !== "" ? Number(editForm.targetPriceMax) : null,
        packagingCost: editForm.packagingCost !== "" ? Number(editForm.packagingCost) : null,
        adsCost: editForm.adsCost !== "" ? Number(editForm.adsCost) : null,
        monthlyTargetUnits: editForm.monthlyTargetUnits ? Number(editForm.monthlyTargetUnits) : 100,
      });
      await refreshAfterMutation("Product overview updated");
    } catch (err) {
      notify("error", err.response?.data?.message || "Update failed");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveMarket = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveMarketResearch(id, {
        ...mrForm,
        estimatedMonthlyDemand: mrForm.estimatedMonthlyDemand ? Number(mrForm.estimatedMonthlyDemand) : null,
        marketGrowthPct: mrForm.marketGrowthPct ? Number(mrForm.marketGrowthPct) : null,
        averageCompetitorPrice: mrForm.averageCompetitorPrice ? Number(mrForm.averageCompetitorPrice) : null,
        averageCompetitorRating: mrForm.averageCompetitorRating ? Number(mrForm.averageCompetitorRating) : null,
        averageCompetitorReviews: mrForm.averageCompetitorReviews ? Number(mrForm.averageCompetitorReviews) : null,
      });
      await refreshAfterMutation("Market research saved");
    } catch (err) {
      notify("error", err.response?.data?.message || "Failed to save market research");
    } finally {
      setBusy(false);
    }
  };

  const handleAddCompetitor = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await addCompetitor(id, {
        ...compForm,
        sellingPrice: compForm.sellingPrice ? Number(compForm.sellingPrice) : null,
        rating: compForm.rating ? Number(compForm.rating) : null,
        reviewCount: compForm.reviewCount !== "" ? Number(compForm.reviewCount) : null,
        estimatedMonthlySales: compForm.estimatedMonthlySales !== "" ? Number(compForm.estimatedMonthlySales) : null,
      });
      setCompForm({
        competitorAsin: "",
        productName: "",
        brand: "",
        sellingPrice: "",
        rating: "",
        reviewCount: "",
        estimatedMonthlySales: "",
        dataSource: "Manual BSR Estimate",
        productUrl: "",
        notes: "",
      });
      await refreshAfterMutation("Competitor added");
    } catch (err) {
      notify("error", err.response?.data?.message || "Failed to add competitor");
    } finally {
      setBusy(false);
    }
  };

  const handleAddKeyword = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await addProductKeyword(id, {
        ...kwForm,
        searchVolume: kwForm.searchVolume !== "" ? Number(kwForm.searchVolume) : null,
        cpc: kwForm.cpc !== "" ? Number(kwForm.cpc) : null,
        cpr: kwForm.cpr !== "" ? Number(kwForm.cpr) : null,
      });
      setKwForm((k) => ({ ...k, keywordText: "", searchVolume: "" }));
      await refreshAfterMutation("Keyword linked to product");
    } catch (err) {
      notify("error", err.response?.data?.message || "Failed to add keyword");
    } finally {
      setBusy(false);
    }
  };

  const handleAddSupplier = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await addSupplier(id, {
        ...supForm,
        productCost: Number(supForm.productCost),
        moq: supForm.moq ? Number(supForm.moq) : null,
        shippingCost: supForm.shippingCost ? Number(supForm.shippingCost) : 0,
        packagingCost: supForm.packagingCost ? Number(supForm.packagingCost) : 0,
        sampleCost: supForm.sampleCost ? Number(supForm.sampleCost) : 0,
        leadTimeDays: supForm.leadTimeDays ? Number(supForm.leadTimeDays) : null,
        qualityRating: Number(supForm.qualityRating || 5),
      });
      setSupForm({
        supplierName: "",
        companyName: "",
        contactPerson: "",
        phone: "",
        email: "",
        location: "",
        productCost: "",
        moq: "",
        shippingCost: "",
        packagingCost: "",
        sampleCost: "",
        leadTimeDays: "",
        paymentTerms: "",
        qualityStatus: "PENDING",
        qualityRating: 7,
        selectedPrimary: false,
        notes: "",
      });
      await refreshAfterMutation("Supplier quotation saved");
    } catch (err) {
      notify("error", err.response?.data?.message || "Failed to add supplier");
    } finally {
      setBusy(false);
    }
  };

  const handleRunAcid = async () => {
    setBusy(true);
    try {
      await runAcidTest(id);
      await calculateOpportunityScore(id);
      await refreshAfterMutation("8-Point Acid Test & Opportunity Score updated");
    } catch (err) {
      notify("error", err.response?.data?.message || "Acid Test failed");
    } finally {
      setBusy(false);
    }
  };

  const handleRecordDecision = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await recordDecision(id, decisionForm);
      await refreshAfterMutation("Product decision recorded");
    } catch (err) {
      notify("error", err.response?.data?.message || "Decision failed");
    } finally {
      setBusy(false);
    }
  };

  const handleGenerateReport = async (format) => {
    setBusy(true);
    try {
      const rep = await generateProductReport(id, format);
      await downloadReportFile(rep.id, format);
      await refreshAfterMutation(`${format} research report generated & downloaded`);
    } catch (err) {
      notify("error", err.response?.data?.message || "Report generation failed");
    } finally {
      setBusy(false);
    }
  };

  if (!product) {
    return (
      <ProductIqLayout title="Loading Product Research…">
        <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">
          Fetching product workspace…
        </div>
      </ProductIqLayout>
    );
  }

  return (
    <ProductIqLayout
      title={product.productName}
      subtitle={`ASIN: ${product.asin || "—"} • ${product.category || "No Category"} • ${product.marketplace}`}
      actions={
        <>
          <ResearchStatusBadge status={product.status} />
          <button
            type="button"
            onClick={async () => {
              const copy = await duplicateProduct(id);
              navigate(`/productiq/products/${copy.id}`);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Duplicate
          </button>
          <button
            type="button"
            onClick={async () => {
              if (!window.confirm("Delete this product permanently?")) return;
              await deleteProduct(id);
              navigate("/productiq/products");
            }}
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            Delete
          </button>
        </>
      }
    >
      {toast && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-medium ${
            toast.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Executive Quick-Stats Strip (RITRON Light Glassmorphism) */}
      <div className="glass-panel-elevated grid gap-3 grid-cols-2 sm:grid-cols-5 p-4 text-slate-900 text-xs">
        <div className="glass-pill rounded-2xl px-3.5 py-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Target Price</p>
          <p className="mt-0.5 text-base font-extrabold tabular-nums text-slate-900">
            {product.sellingPrice != null ? `₹${product.sellingPrice}` : "—"}
          </p>
        </div>
        <div className="glass-pill rounded-2xl px-3.5 py-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Est. Margin</p>
          <p className="mt-0.5 text-base font-extrabold tabular-nums text-emerald-700">
            {profitability?.available ? `${profitability.profitMarginPct}%` : "—"}
          </p>
        </div>
        <div className="glass-pill rounded-2xl px-3.5 py-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Est. Net Profit</p>
          <p className="mt-0.5 text-base font-extrabold tabular-nums text-emerald-700">
            {profitability?.available ? `₹${profitability.netProfit}` : "—"}
          </p>
        </div>
        <div className="glass-pill rounded-2xl px-3.5 py-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Acid Test</p>
          <div className="mt-1">
            {acidLatest ? <ResearchStatusBadge status={acidLatest.overallStatus} /> : <span className="text-slate-500">Not run</span>}
          </div>
        </div>
        <div className="glass-spotlight-card rounded-2xl px-3.5 py-2.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-orange-700">Opportunity Score</p>
          <p className="mt-0.5 text-base font-black tabular-nums text-orange-600">
            {score?.totalScore != null ? `${score.totalScore}/100` : "—"}
          </p>
        </div>
      </div>

      {/* 10 Segmented Tabs */}
      <div className="glass-panel flex flex-wrap gap-1.5 p-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === t.id
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm shadow-orange-500/20"
                : "text-slate-700 hover:bg-white/80 hover:text-orange-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ==================== TAB 1: INTELLIGENCE OVERVIEW ==================== */}
      {activeTab === "overview" && editForm && (
        <div className="space-y-6">
          <ProductIntelligenceOverview
            intelligence={intelligence}
            score={score}
            acidLatest={acidLatest}
            busy={busy}
            onRunAcidTest={handleRunAcid}
            onJumpTab={setTab}
            onRecalculateScore={async () => {
              setBusy(true);
              try {
                await calculateOpportunityScore(id);
                await refreshAfterMutation("Opportunity score recalculated");
              } finally {
                setBusy(false);
              }
            }}
          />

          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <form onSubmit={handleSaveOverview} className="rounded-3xl border border-orange-200/80 bg-white p-6 space-y-4 text-xs">
              <h3 className="text-base font-bold text-slate-900">Product Specifications &amp; Targets</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Product Name</label>
                <input type="text" required value={editForm.productName} onChange={(e) => setEditForm({ ...editForm, productName: e.target.value })} />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Research Status</label>
                <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}>
                  {PRODUCT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">ASIN</label>
                <input type="text" value={editForm.asin || ""} onChange={(e) => setEditForm({ ...editForm, asin: e.target.value })} />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Category</label>
                <select value={editForm.category || ""} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}>
                  {PRODUCT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Selling Price</label>
                <input type="number" step="0.01" value={editForm.sellingPrice} onChange={(e) => setEditForm({ ...editForm, sellingPrice: e.target.value })} />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Weight (grams)</label>
                <input type="number" value={editForm.weightGrams} onChange={(e) => setEditForm({ ...editForm, weightGrams: e.target.value })} />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Dimensions</label>
                <input type="text" value={editForm.dimensionsLabel || ""} onChange={(e) => setEditForm({ ...editForm, dimensionsLabel: e.target.value })} />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Fulfillment / Zone</label>
                <div className="grid grid-cols-2 gap-2">
                  <select value={editForm.fulfillmentMode || "EASY_SHIP"} onChange={(e) => setEditForm({ ...editForm, fulfillmentMode: e.target.value })}>
                    <option value="EASY_SHIP">Easy Ship</option>
                    <option value="FBA">FBA</option>
                    <option value="SELF_SHIP">Self Ship</option>
                  </select>
                  <select value={editForm.shippingZone || "NATIONAL"} onChange={(e) => setEditForm({ ...editForm, shippingZone: e.target.value })}>
                    <option value="LOCAL">Local</option>
                    <option value="REGIONAL">Regional</option>
                    <option value="NATIONAL">National</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Target Price Min / Max</label>
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" placeholder="Min" value={editForm.targetPriceMin} onChange={(e) => setEditForm({ ...editForm, targetPriceMin: e.target.value })} />
                  <input type="number" placeholder="Max" value={editForm.targetPriceMax} onChange={(e) => setEditForm({ ...editForm, targetPriceMax: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Target Margin % / Ads Cost</label>
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" step="0.1" value={editForm.targetMarginPct} onChange={(e) => setEditForm({ ...editForm, targetMarginPct: e.target.value })} />
                  <input type="number" step="0.1" placeholder="Ads/unit" value={editForm.adsCost} onChange={(e) => setEditForm({ ...editForm, adsCost: e.target.value })} />
                </div>
              </div>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Notes</label>
              <textarea rows={3} value={editForm.notes || ""} onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })} />
            </div>
            <button type="submit" disabled={busy} className="rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-5 py-2.5 font-semibold text-white">
              {busy ? "Saving…" : "Save Product Changes"}
            </button>
          </form>

          <ProductScoreCard
            score={score}
            loading={busy}
            onRecalculate={async () => {
              setBusy(true);
              try {
                await calculateOpportunityScore(id);
                await refreshAfterMutation("Opportunity score recalculated");
              } finally {
                setBusy(false);
              }
            }}
          />
          </div>
        </div>
      )}

      {/* ==================== TAB 2: MARKET RESEARCH ==================== */}
      {activeTab === "market" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
            <strong>Data Integrity Rule:</strong> {marketData?.disclaimer}
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <form onSubmit={handleSaveMarket} className="rounded-3xl border border-orange-200/80 bg-white p-6 space-y-4 text-xs">
              <h3 className="text-base font-bold text-slate-900">Record Market Research</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Est. Monthly Demand (Units)</label>
                  <input type="number" value={mrForm.estimatedMonthlyDemand} onChange={(e) => setMrForm({ ...mrForm, estimatedMonthlyDemand: e.target.value })} />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Demand Trend</label>
                  <select value={mrForm.demandTrend} onChange={(e) => setMrForm({ ...mrForm, demandTrend: e.target.value })}>
                    <option value="GROWING">Growing</option>
                    <option value="STABLE">Stable</option>
                    <option value="SEASONAL">Seasonal</option>
                    <option value="DECLINING">Declining</option>
                    <option value="UNKNOWN">Unknown</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Market Growth %</label>
                  <input type="number" step="0.1" value={mrForm.marketGrowthPct} onChange={(e) => setMrForm({ ...mrForm, marketGrowthPct: e.target.value })} />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Market Competition</label>
                  <select value={mrForm.marketCompetition} onChange={(e) => setMrForm({ ...mrForm, marketCompetition: e.target.value })}>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Data Source *</label>
                  <input type="text" required value={mrForm.dataSource} onChange={(e) => setMrForm({ ...mrForm, dataSource: e.target.value })} />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Collection Date</label>
                  <input type="date" value={mrForm.collectionDate} onChange={(e) => setMrForm({ ...mrForm, collectionDate: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Seasonality &amp; Notes</label>
                <input type="text" placeholder="e.g. Q4 Festive peak, evergreen rest of year" value={mrForm.seasonality} onChange={(e) => setMrForm({ ...mrForm, seasonality: e.target.value })} />
              </div>
              <button type="submit" disabled={busy} className="rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-5 py-2.5 font-semibold text-white">
                Save Market Research
              </button>
            </form>

            <div className="rounded-3xl border border-orange-200/80 bg-white p-6 space-y-4 text-xs">
              <h3 className="text-base font-bold text-slate-900">Import Historical / Market CSV</h3>
              <button
                type="button"
                onClick={() =>
                  downloadCsvTemplate(
                    "market-research-template.csv",
                    ["estimated_monthly_demand", "demand_trend", "market_growth_pct", "market_competition", "data_source", "collection_date"],
                    ["1800", "GROWING", "14.5", "MEDIUM", "Amazon Opportunity Explorer", "2026-12-01"]
                  )
                }
                className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-1.5 font-semibold text-orange-800"
              >
                Download CSV Template
              </button>
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  await importMarketResearch(id, file);
                  await refreshAfterMutation("Market research CSV imported");
                }}
              />

              <div className="pt-3 border-t border-slate-100 space-y-2">
                <h4 className="font-bold text-slate-700">Recorded History ({(marketData?.history || []).length})</h4>
                {(marketData?.history || []).map((h) => (
                  <div key={h.id} className="rounded-xl bg-slate-50 p-3 space-y-1">
                    <div className="font-semibold text-slate-800">
                      Est. Demand: {h.estimatedMonthlyDemand ?? "—"} ({h.demandTrend})
                    </div>
                    <DataSourceLabel source={h.dataSource} date={h.collectionDate} estimated />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: COMPETITORS ==================== */}
      {activeTab === "competitors" && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
            <form onSubmit={handleAddCompetitor} className="rounded-3xl border border-orange-200/80 bg-white p-6 space-y-3 text-xs">
              <h3 className="text-base font-bold text-slate-900">Add Competitor Listing</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <input type="text" required placeholder="Competitor Product Name *" value={compForm.productName} onChange={(e) => setCompForm({ ...compForm, productName: e.target.value })} className="sm:col-span-2" />
                <input
                  type="text"
                  placeholder="ASIN or Amazon URL (auto-fills)"
                  value={compForm.competitorAsin}
                  onChange={(e) => {
                    const val = e.target.value;
                    const info = extractAmazonUrlInfo(val);
                    setCompForm((prev) => ({
                      ...prev,
                      competitorAsin: info?.asin || val,
                      productUrl: val.startsWith("http") ? val : (info?.cleanUrl || prev.productUrl),
                      productName: !prev.productName && info?.suggestedName ? info.suggestedName : prev.productName,
                    }));
                  }}
                />
                <input type="number" step="0.01" placeholder="Selling Price" value={compForm.sellingPrice} onChange={(e) => setCompForm({ ...compForm, sellingPrice: e.target.value })} />
                <input type="number" step="0.1" max="5" placeholder="Rating (e.g. 4.3)" value={compForm.rating} onChange={(e) => setCompForm({ ...compForm, rating: e.target.value })} />
                <input type="number" placeholder="Product Reviews (count)" value={compForm.reviewCount} onChange={(e) => setCompForm({ ...compForm, reviewCount: e.target.value })} />
                <input type="number" placeholder="Est. Monthly Sales" value={compForm.estimatedMonthlySales} onChange={(e) => setCompForm({ ...compForm, estimatedMonthlySales: e.target.value })} />
                <input type="text" placeholder="Brand" value={compForm.brand} onChange={(e) => setCompForm({ ...compForm, brand: e.target.value })} />
                <input type="text" placeholder="Data Source" value={compForm.dataSource} onChange={(e) => setCompForm({ ...compForm, dataSource: e.target.value })} />
              </div>
              <button type="submit" disabled={busy} className="rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-5 py-2 font-semibold text-white">
                + Add Competitor
              </button>
            </form>

            <div className="rounded-3xl border border-orange-200/80 bg-white p-6 space-y-3 text-xs">
              <h3 className="text-base font-bold text-slate-900">Import Competitors CSV/Excel</h3>
              <button
                type="button"
                onClick={() =>
                  downloadCsvTemplate(
                    "competitors-template.csv",
                    ["competitor_asin", "product_name", "brand", "selling_price", "rating", "review_count", "estimated_monthly_sales", "data_source"],
                    ["B0COMP01", "Competing Organizer", "BrandX", "949", "4.3", "420", "280", "Manual BSR Estimate"]
                  )
                }
                className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-1.5 font-semibold text-orange-800"
              >
                Download CSV Template
              </button>
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  await importCompetitors(id, file);
                  await refreshAfterMutation("Competitors imported");
                }}
              />
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700">Quick Paste (Excel / Helium10 / Keepa)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setCompPasteText(
                        "ASIN\tTitle\tPrice\tRating\tReviews\tSales\n" +
                          "B0COMP101\tSteel Spice Rack Pro\t₹949\t4.3\t420\t280\n" +
                          "B0COMP102\tKitchen Counter Organizer\t₹1,099\t4.4\t11500\t450"
                      )
                    }
                    className="text-[11px] font-semibold text-orange-600 hover:underline"
                  >
                    Fill Sample
                  </button>
                </div>
                <textarea
                  rows={3}
                  placeholder="Paste Excel / Helium10 Xray / Keepa table rows here..."
                  value={compPasteText}
                  onChange={(e) => setCompPasteText(e.target.value)}
                />
                <button
                  type="button"
                  disabled={!compPasteText.trim() || busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      const res = await pasteCompetitors(id, compPasteText);
                      setCompPasteText("");
                      await refreshAfterMutation(`Pasted ${res.importedRows} competitors`);
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="w-full rounded-xl bg-slate-900 px-3 py-2 font-semibold text-white hover:bg-orange-600"
                >
                  Paste &amp; Import Competitors
                </button>
              </div>
            </div>
          </div>

          <CompetitorTable
            competitors={compData.competitors || []}
            summary={compData.summary}
            intelligence={intelligence || compData?.intelligenceSummary}
            marketplace={product.marketplace}
            onDelete={async (cid) => {
              await deleteCompetitor(cid);
              await refreshAfterMutation("Competitor removed");
            }}
          />
        </div>
      )}

      {/* ==================== TAB 4: REVIEWS & DIFFERENTIATION ==================== */}
      {activeTab === "reviews" && (
        <ReviewAndDiffPanel
          intelligence={intelligence || compData?.intelligenceSummary}
          busy={busy}
          onAnalyzeReviews={async (payload) => {
            setBusy(true);
            try {
              const res = await analyzeProductIntelligence(id, payload);
              setIntelligence(res);
              await loadCore();
              notify("success", "Review & differentiation intelligence saved & updated");
            } catch (err) {
              notify("error", err.response?.data?.message || "Failed to analyze reviews");
            } finally {
              setBusy(false);
            }
          }}
        />
      )}

      {/* ==================== TAB 4: KEYWORDS ==================== */}
      {activeTab === "keywords" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
            <strong>Keyword Integrity Rules:</strong> Google Keyword Planner reflects Google search data (not Amazon search volume); Google Trends reflects relative interest. Missing volumes are shown as <strong>UNAVAILABLE</strong>.
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
            <form onSubmit={handleAddKeyword} className="rounded-3xl border border-orange-200/80 bg-white p-6 space-y-3 text-xs">
              <h3 className="text-base font-bold text-slate-900">Add &amp; Link Keyword</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <input type="text" required placeholder="Keyword phrase *" value={kwForm.keywordText} onChange={(e) => setKwForm({ ...kwForm, keywordText: e.target.value })} className="sm:col-span-2" />
                <select value={kwForm.keywordType} onChange={(e) => setKwForm({ ...kwForm, keywordType: e.target.value })}>
                  <option value="PRIMARY">Primary</option>
                  <option value="SECONDARY">Secondary</option>
                  <option value="LONG_TAIL">Long-tail</option>
                  <option value="COMPETITOR">Competitor</option>
                  <option value="SEASONAL">Seasonal</option>
                </select>
                <input type="number" placeholder="Search Volume (optional)" value={kwForm.searchVolume} onChange={(e) => setKwForm({ ...kwForm, searchVolume: e.target.value })} />
                <input type="text" placeholder="Data Source" value={kwForm.dataSource} onChange={(e) => setKwForm({ ...kwForm, dataSource: e.target.value })} />
                <select value={kwForm.competition} onChange={(e) => setKwForm({ ...kwForm, competition: e.target.value })}>
                  <option value="LOW">Low Comp.</option>
                  <option value="MEDIUM">Medium Comp.</option>
                  <option value="HIGH">High Comp.</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-slate-700">
                <input type="checkbox" checked={kwForm.marketplaceSpecificVolume} onChange={(e) => setKwForm({ ...kwForm, marketplaceSpecificVolume: e.target.checked })} />
                Verified marketplace-specific Amazon search volume (from Amazon Opportunity Explorer / Seller Central)
              </label>
              <button type="submit" disabled={busy} className="rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-5 py-2 font-semibold text-white">
                + Link Keyword
              </button>
            </form>

            <div className="rounded-3xl border border-orange-200/80 bg-white p-6 space-y-3 text-xs">
              <h3 className="text-base font-bold text-slate-900">Import Keywords CSV/Excel</h3>
              <button
                type="button"
                onClick={() =>
                  downloadCsvTemplate(
                    "keywords-template.csv",
                    ["keyword", "keyword_type", "search_volume", "marketplace_specific", "competition", "cpc", "data_source"],
                    ["steel spice rack", "PRIMARY", "2400", "true", "MEDIUM", "8.50", "Amazon Opportunity Explorer"]
                  )
                }
                className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-1.5 font-semibold text-orange-800"
              >
                Download CSV Template
              </button>
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  await importKeywords(id, file);
                  await refreshAfterMutation("Keywords imported");
                }}
              />
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700">Quick Paste Keywords (List or Table)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setKwPasteText(
                        "keyword\tsearch_volume\tdata_source\n" +
                          "spice rack for kitchen\t12000\tAmazon Opportunity Explorer\n" +
                          "stainless steel masala stand\t4800\tAmazon Opportunity Explorer"
                      )
                    }
                    className="text-[11px] font-semibold text-orange-600 hover:underline"
                  >
                    Fill Sample
                  </button>
                </div>
                <textarea
                  rows={3}
                  placeholder="Paste one keyword per line OR copy-paste Opportunity Explorer / Keyword Planner table..."
                  value={kwPasteText}
                  onChange={(e) => setKwPasteText(e.target.value)}
                />
                <button
                  type="button"
                  disabled={!kwPasteText.trim() || busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      const res = await pasteKeywords(id, kwPasteText);
                      setKwPasteText("");
                      await refreshAfterMutation(`Imported ${res.importedRows} keywords`);
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="w-full rounded-xl bg-slate-900 px-3 py-2 font-semibold text-white hover:bg-orange-600"
                >
                  Paste &amp; Import Keywords
                </button>
              </div>
            </div>
          </div>

          <KeywordTable
            keywords={keywords}
            onToggleVault={async (kid, val) => {
              await toggleKeywordVault(kid, val);
              await refreshAfterMutation("Keyword Vault updated");
            }}
            onUnlink={async (kid) => {
              await unlinkProductKeyword(id, kid);
              await refreshAfterMutation("Keyword unlinked");
            }}
          />
        </div>
      )}

      {/* ==================== TAB 5: ACID TEST ==================== */}
      {activeTab === "acid-test" && (
        <AcidTestChecklist
          latestRun={acidLatest}
          history={acidHistory}
          loading={busy}
          onRun={handleRunAcid}
        />
      )}

      {/* ==================== TAB 6: SUPPLIERS ==================== */}
      {activeTab === "suppliers" && (
        <div className="space-y-6">
          <form onSubmit={handleAddSupplier} className="rounded-3xl border border-orange-200/80 bg-white p-6 space-y-3 text-xs">
            <h3 className="text-base font-bold text-slate-900">Add Supplier Quotation</h3>
            <div className="grid gap-3 sm:grid-cols-4">
              <input type="text" required placeholder="Supplier Name *" value={supForm.supplierName} onChange={(e) => setSupForm({ ...supForm, supplierName: e.target.value })} />
              <input type="text" placeholder="Company Name" value={supForm.companyName} onChange={(e) => setSupForm({ ...supForm, companyName: e.target.value })} />
              <input type="text" placeholder="Location (e.g. Delhi / Surat)" value={supForm.location} onChange={(e) => setSupForm({ ...supForm, location: e.target.value })} />
              <input type="number" step="0.01" required placeholder="Unit Product Cost *" value={supForm.productCost} onChange={(e) => setSupForm({ ...supForm, productCost: e.target.value })} />
              <input type="number" step="0.01" placeholder="Shipping / Unit" value={supForm.shippingCost} onChange={(e) => setSupForm({ ...supForm, shippingCost: e.target.value })} />
              <input type="number" step="0.01" placeholder="Packaging / Unit" value={supForm.packagingCost} onChange={(e) => setSupForm({ ...supForm, packagingCost: e.target.value })} />
              <input type="number" placeholder="MOQ (units)" value={supForm.moq} onChange={(e) => setSupForm({ ...supForm, moq: e.target.value })} />
              <input type="number" placeholder="Lead Time (days)" value={supForm.leadTimeDays} onChange={(e) => setSupForm({ ...supForm, leadTimeDays: e.target.value })} />
              <select value={supForm.qualityStatus} onChange={(e) => setSupForm({ ...supForm, qualityStatus: e.target.value })}>
                <option value="PENDING">Quality: Pending</option>
                <option value="SAMPLE_ORDERED">Sample Ordered</option>
                <option value="APPROVED">Quality Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
              <input type="number" min="1" max="10" placeholder="Quality Rating (1-10)" value={supForm.qualityRating} onChange={(e) => setSupForm({ ...supForm, qualityRating: e.target.value })} />
              <input type="text" placeholder="Contact / Email / Terms" value={supForm.paymentTerms} onChange={(e) => setSupForm({ ...supForm, paymentTerms: e.target.value })} className="sm:col-span-2" />
            </div>
            <label className="flex items-center gap-2 text-slate-700">
              <input type="checkbox" checked={supForm.selectedPrimary} onChange={(e) => setSupForm({ ...supForm, selectedPrimary: e.target.checked })} />
              Use as Primary Supplier for Profitability Calculation
            </label>
            <button type="submit" disabled={busy} className="rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-5 py-2 font-semibold text-white">
              + Add Supplier Quote
            </button>
          </form>

          <SupplierComparison
            suppliers={supData.suppliers || []}
            recommendedSupplier={supData.recommendedSupplier}
            recommendationNote={supData.recommendationNote}
            marketplace={product.marketplace}
            onSetPrimary={async (s) => {
              await updateSupplier(s.id, { ...s, selectedPrimary: true });
              await refreshAfterMutation(`Primary supplier set to ${s.supplierName}`);
            }}
            onDelete={async (sid) => {
              await deleteSupplier(sid);
              await refreshAfterMutation("Supplier removed");
            }}
          />
        </div>
      )}

      {/* ==================== TAB 7: PROFITABILITY ==================== */}
      {activeTab === "profitability" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-orange-200/80 bg-white p-5 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900">
              What-If Overrides (Optional — Passed Directly to Existing Profit Calculator)
            </h3>
            <div className="grid gap-3 sm:grid-cols-5 items-end">
              <input type="number" step="0.01" placeholder="Override COGS" value={profitOverrides.customCogs} onChange={(e) => setProfitOverrides({ ...profitOverrides, customCogs: e.target.value })} />
              <input type="number" step="0.01" placeholder="Override Shipping" value={profitOverrides.customShipping} onChange={(e) => setProfitOverrides({ ...profitOverrides, customShipping: e.target.value })} />
              <input type="number" step="0.01" placeholder="Override Packaging" value={profitOverrides.customPackaging} onChange={(e) => setProfitOverrides({ ...profitOverrides, customPackaging: e.target.value })} />
              <input type="number" step="0.01" placeholder="Override Ads/unit" value={profitOverrides.customAds} onChange={(e) => setProfitOverrides({ ...profitOverrides, customAds: e.target.value })} />
              <button
                type="button"
                onClick={async () => {
                  const params = {};
                  Object.entries(profitOverrides).forEach(([k, v]) => {
                    if (v !== "") params[k] = Number(v);
                  });
                  const res = await getProductProfitability(id, params);
                  setProfitability(res);
                }}
                className="rounded-xl bg-slate-900 px-4 py-3 font-semibold text-white hover:bg-orange-600"
              >
                Simulate
              </button>
            </div>
          </div>

          <ProfitabilitySummary
            profitability={profitability}
            pricingIntelligence={(intelligence || compData?.intelligenceSummary)?.pricingIntelligence}
            marketplace={product.marketplace}
          />
        </div>
      )}

      {/* ==================== TAB 9: EXECUTIVE REPORTS ==================== */}
      {activeTab === "reports" && (
        <div className="rounded-3xl border border-orange-200/80 bg-white p-6 space-y-5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Generate Executive Product Research Report (V2)</h3>
              <p className="text-slate-500">Multi-section investor/partner-ready report covering all 10 verified intelligence pillars.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {["PDF", "EXCEL", "CSV"].map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  disabled={busy}
                  onClick={() => handleGenerateReport(fmt)}
                  className="rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-4 py-2 font-semibold text-white hover:from-orange-700 hover:to-amber-600"
                >
                  Export {fmt}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {[
              "1. Executive Summary",
              "2. Market Research",
              "3. Competitor Intelligence",
              "4. Review Intelligence",
              "5. Pricing & Profitability",
              "6. Supplier Analysis",
              "7. 8-Point ACID Test",
              "8. Product Differentiation",
              "9. Risk Assessment",
              "10. Final Action Plan",
            ].map((sec) => (
              <div key={sec} className="rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                {sec}
              </div>
            ))}
          </div>

          <div className="divide-y divide-slate-100">
            {reports.map((rep) => (
              <div key={rep.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-slate-900">{rep.title}</div>
                  <div className="text-[11px] text-slate-500">
                    Format: {rep.format} • Created: {formatDateTime(rep.createdAt)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => downloadReportFile(rep.id, rep.format)}
                  className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 font-semibold text-orange-800"
                >
                  Download {rep.format}
                </button>
              </div>
            ))}
            {reports.length === 0 && (
              <p className="py-6 text-center text-slate-500">No reports generated for this product yet.</p>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 9: NOTES & HISTORY ==================== */}
      {activeTab === "notes" && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Decision Management + Notes */}
          <div className="space-y-6">
            <form onSubmit={handleRecordDecision} className="rounded-3xl border border-orange-200/80 bg-white p-6 space-y-3 text-xs">
              <h3 className="text-base font-bold text-slate-900">Final Launch Decision</h3>
              <p className="text-slate-500">
                System recommendation: <ResearchStatusBadge status={score?.recommendation || "REVIEW"} />
              </p>
              <select
                value={decisionForm.finalDecision}
                onChange={(e) => setDecisionForm({ ...decisionForm, finalDecision: e.target.value })}
              >
                <option value="GO">GO — Approve for Launch</option>
                <option value="REVIEW">REVIEW — Needs Further Research</option>
                <option value="NO_GO">NO GO — Reject Product</option>
              </select>
              <input
                type="text"
                placeholder="Decision summary / reason"
                value={decisionForm.reason}
                onChange={(e) => setDecisionForm({ ...decisionForm, reason: e.target.value })}
              />
              {score?.recommendation && decisionForm.finalDecision !== score.recommendation && (
                <textarea
                  rows={2}
                  required
                  placeholder="Mandatory explanation required when overriding system recommendation *"
                  value={decisionForm.overrideExplanation}
                  onChange={(e) => setDecisionForm({ ...decisionForm, overrideExplanation: e.target.value })}
                />
              )}
              <button type="submit" disabled={busy} className="rounded-xl bg-slate-900 px-5 py-2.5 font-semibold text-white hover:bg-orange-600">
                Record Final Decision
              </button>

              {decisions.length > 0 && (
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <h4 className="font-bold text-slate-700">Decision History</h4>
                  {decisions.map((d) => (
                    <div key={d.id} className="rounded-xl bg-slate-50 p-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <ResearchStatusBadge status={d.finalDecision} />
                        <span className="text-[11px] text-slate-400">{formatDateTime(d.decidedAt)}</span>
                      </div>
                      <p className="text-slate-700">{d.overridden ? `Override: ${d.overrideExplanation}` : d.decisionReason}</p>
                    </div>
                  ))}
                </div>
              )}
            </form>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await addNote(id, noteForm);
                setNoteForm({ title: "", content: "" });
                await refreshAfterMutation("Research note saved");
              }}
              className="rounded-3xl border border-orange-200/80 bg-white p-6 space-y-3 text-xs"
            >
              <h3 className="text-base font-bold text-slate-900">Research Notes</h3>
              <input type="text" placeholder="Note title" value={noteForm.title} onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })} />
              <textarea rows={3} required placeholder="Write research observations…" value={noteForm.content} onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })} />
              <button type="submit" className="rounded-xl bg-orange-600 px-4 py-2 font-semibold text-white">
                + Add Note
              </button>
              <div className="space-y-2 pt-2">
                {notes.map((n) => (
                  <div key={n.id} className="rounded-xl border border-slate-100 bg-orange-50/40 p-3">
                    <div className="flex justify-between font-semibold text-slate-900">
                      <span>{n.title}</span>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteNote(n.id);
                          await refreshAfterMutation("Note deleted");
                        }}
                        className="text-rose-600 text-[11px]"
                      >
                        Delete
                      </button>
                    </div>
                    <p className="mt-1 text-slate-700 whitespace-pre-wrap">{n.content}</p>
                    <p className="mt-1 text-[10px] text-slate-400">{formatDateTime(n.createdAt)}</p>
                  </div>
                ))}
              </div>
            </form>
          </div>

          {/* Audit Timeline */}
          <div className="rounded-3xl border border-orange-200/80 bg-white p-6 space-y-3 text-xs h-fit">
            <h3 className="text-base font-bold text-slate-900">Research History Timeline</h3>
            <div className="divide-y divide-slate-100 max-h-[540px] overflow-y-auto">
              {history.map((h) => (
                <div key={h.id} className="py-2.5">
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-slate-900">{h.summary}</span>
                    <span className="text-[11px] text-slate-400 whitespace-nowrap">{formatDateTime(h.createdAt)}</span>
                  </div>
                  {h.details && <p className="text-slate-600 mt-0.5">{h.details}</p>}
                  <p className="text-[10px] text-slate-400 mt-0.5">{h.actionType} • {h.actorEmail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </ProductIqLayout>
  );
}

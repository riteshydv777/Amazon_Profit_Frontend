import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductIqLayout from "../components/ProductIqLayout";
import ProductCard from "../components/ProductCard";
import ResearchStatusBadge from "../components/ResearchStatusBadge";
import { getProductIqDashboard, loadDemoWorkspace } from "../services/productIqApi";
import { formatDateTime } from "../utils/productIqHelpers";

export default function ProductIqDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [demoBusy, setDemoBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getProductIqDashboard();
      setData(res);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to load ProductIQ dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleLoadDemo = async () => {
    setDemoBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await loadDemoWorkspace();
      setNotice(res.message || "Sample research products loaded.");
      await fetchDashboard();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to load sample data");
    } finally {
      setDemoBusy(false);
    }
  };

  return (
    <ProductIqLayout
      title="ProductIQ Research & Validation"
      subtitle="Discover opportunities, validate 8-point Acid Test criteria, compare suppliers, and launch profitable Amazon products."
      actions={
        <>
          <button
            type="button"
            onClick={handleLoadDemo}
            disabled={demoBusy}
            className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
          >
            {demoBusy ? "Loading Sample…" : "Load Sample Data"}
          </button>
          <Link
            to="/productiq/discovery"
            className="rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:from-orange-700 hover:to-amber-600"
          >
            + Discover / Add Product
          </Link>
          <Link
            to="/productiq/compare"
            className="rounded-xl border border-orange-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:border-orange-400"
          >
            Compare Products
          </Link>
        </>
      }
    >
      {notice && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-orange-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading ProductIQ intelligence…
        </div>
      ) : (
        <>
          {/* KPI Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label="Total Researched Products" value={data?.totalResearchedProducts ?? 0} sub={`${data?.productsRequiringResearch ?? 0} need more research`} accent="bg-orange-500" />
            <KpiCard label="Under Research & Acid Test" value={data?.productsUnderResearch ?? 0} sub={`${data?.shortlistedProducts ?? 0} shortlisted`} accent="bg-amber-500" />
            <KpiCard label="Approved / Rejected" value={`${data?.approvedProducts ?? 0} / ${data?.rejectedProducts ?? 0}`} sub="Decision lifecycle tracking" accent="bg-emerald-500" />
            <KpiCard label="Avg Opportunity Score" value={`${data?.averageOpportunityScore ?? 0}/100`} sub="Missing data excluded from positive score" highlight />
          </div>

          {/* Status Distribution + Activity Timeline */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.04)] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold tracking-tight text-slate-900">Product Pipeline Distribution</h3>
                <span className="text-[11px] font-medium text-slate-400">Lifecycle Funnel</span>
              </div>
              <div className="space-y-3">
                {Object.entries(data?.statusDistribution || {}).map(([status, count]) => {
                  const total = Math.max(1, data?.totalResearchedProducts || 1);
                  const pct = Math.min(100, Math.round((count / total) * 100));
                  return (
                    <div key={status} className="text-xs">
                      <div className="flex justify-between items-center mb-1.5">
                        <ResearchStatusBadge status={status} />
                        <span className="font-bold tabular-nums text-slate-800">{count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.04)] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold tracking-tight text-slate-900">Recent Research Activity</h3>
                <Link to="/productiq/products" className="text-xs font-semibold text-orange-600 hover:text-orange-700">
                  View All →
                </Link>
              </div>
              {(data?.recentActivity || []).length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  No activity yet. Load sample data or add a product in Product Discovery.
                </p>
              ) : (
                <div className="relative pl-4 space-y-3.5 max-h-64 overflow-y-auto text-xs before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
                  {(data?.recentActivity || []).slice(0, 8).map((act) => (
                    <div key={act.id} className="relative flex items-start justify-between gap-3">
                      <span className="absolute -left-4 top-1.5 h-2.5 w-2.5 rounded-full bg-orange-500 ring-4 ring-white" />
                      <div>
                        <Link
                          to={`/productiq/products/${act.productId}`}
                          className="font-bold text-slate-800 hover:text-orange-600 transition"
                        >
                          {act.summary}
                        </Link>
                        {act.details && (
                          <div className="text-[11px] text-slate-500 mt-0.5">{act.details}</div>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 whitespace-nowrap tabular-nums">
                        {formatDateTime(act.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Top Opportunities */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Top Product Opportunities</h3>
              <Link to="/productiq/products" className="text-xs font-semibold text-orange-600">
                Open Product Database →
              </Link>
            </div>
            {(data?.topOpportunities || []).length === 0 ? (
              <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-8 text-center text-sm text-slate-500 space-y-3">
                <p>
                  No researched products yet. Start in{" "}
                  <Link to="/productiq/discovery" className="font-semibold text-orange-600 underline">
                    Product Discovery
                  </Link>{" "}
                  or load pre-filled sample workflows to explore Acid Test, Opportunity Score &amp; Reports immediately.
                </p>
                <button
                  type="button"
                  onClick={handleLoadDemo}
                  disabled={demoBusy}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
                >
                  {demoBusy ? "Loading Sample…" : "Load 1-Click Sample Products"}
                </button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {(data?.topOpportunities || []).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>

          {/* Zero Paid API Architecture Banner */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong>Active Data Mode (₹0 Paid APIs):</strong>{" "}
              {(data?.providers || []).map((pr) => pr.displayName).join(", ")}
            </div>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-semibold text-emerald-700">
              Modular Provider Ready (SP-API / DataForSEO)
            </span>
          </div>
        </>
      )}
    </ProductIqLayout>
  );
}

function KpiCard({ label, value, sub, highlight = false, accent = "bg-orange-500" }) {
  if (highlight) {
    return (
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-5 text-white shadow-[0_12px_30px_rgba(15,23,42,0.16)] ring-1 ring-white/10">
        <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-orange-500/20 blur-xl" />
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>
        <p className="mt-2 text-3xl font-black tabular-nums text-orange-400">{value}</p>
        <p className="mt-1 text-[11px] text-slate-400">{sub}</p>
      </div>
    );
  }
  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
      <span className={`absolute inset-x-0 top-0 h-1 ${accent}`} />
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-black tabular-nums text-slate-900">{value}</p>
      <p className="mt-1 text-[11px] text-slate-500">{sub}</p>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  clearAdminDiagnostics,
  getAdminDiagnostics,
  getAdminOverview,
  getAdminPricing,
  getAdminUsers,
  getDatabaseOverview,
  getDatabaseTableRows,
  getServerMetrics,
  grantUserFreeAccess,
  revokeUserFreeAccess,
  toggleUserStatus,
  updateAdminPricing,
} from "../api/admin";
import { logout } from "../utils/auth";
import AdminRitronLearningTab from "../features/ritron/components/AdminRitronLearningTab";
import AdminSellerHubTab from "../features/sellerhub/components/AdminSellerHubTab";

const TABS = [
  { id: "overview", label: "Project Overview" },
  { id: "users", label: "Users & Free Access" },
  { id: "database", label: "Live Database" },
  { id: "server", label: "Server Capability" },
  { id: "pricing", label: "Pricing Manager" },
  { id: "diagnostics", label: "Website Diagnostics" },
  { id: "ritron-learning", label: "RITRON Learning" },
  { id: "seller-hub", label: "Seller Hub" },
];

const formatInr = (val) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(val || 0));

const formatDateTime = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const adminEmail =
    typeof window !== "undefined" ? localStorage.getItem("userEmail") : "Admin";

  const [activeTab, setActiveTab] = useState("overview");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [toast, setToast] = useState(null);

  // State per section
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [grantTarget, setGrantTarget] = useState(null);
  const [grantForm, setGrantForm] = useState({
    durationAmount: 7,
    durationUnit: "DAYS",
    customUntil: "",
    planName: "Pro Trial (Admin Granted)",
    note: "",
  });

  const [dbOverview, setDbOverview] = useState(null);
  const [selectedTable, setSelectedTable] = useState("users");
  const [tableData, setTableData] = useState(null);
  const [tablePage, setTablePage] = useState(0);

  const [serverMetrics, setServerMetrics] = useState(null);
  const [pricingPlans, setPricingPlans] = useState([]);
  const [pricingDrafts, setPricingDrafts] = useState({});
  const [diagnostics, setDiagnostics] = useState(null);
  const [busyAction, setBusyAction] = useState(false);

  const notify = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  const loadOverview = useCallback(async () => {
    const data = await getAdminOverview();
    setOverview(data);
  }, []);

  const loadUsers = useCallback(async () => {
    const data = await getAdminUsers();
    setUsers(Array.isArray(data) ? data : []);
  }, []);

  const loadDatabase = useCallback(
    async (tbl = selectedTable, page = tablePage) => {
      const [ov, rows] = await Promise.all([
        getDatabaseOverview(),
        getDatabaseTableRows(tbl, page, 20),
      ]);
      setDbOverview(ov);
      setTableData(rows);
    },
    [selectedTable, tablePage]
  );

  const loadServer = useCallback(async () => {
    const data = await getServerMetrics();
    setServerMetrics(data);
  }, []);

  const loadPricing = useCallback(async () => {
    const data = await getAdminPricing();
    const list = Array.isArray(data) ? data : [];
    setPricingPlans(list);
    const drafts = {};
    list.forEach((p) => {
      drafts[p.id] = {
        name: p.name || "",
        badge: p.badge || "",
        priceInr: p.priceInr ?? 0,
        periodLabel: p.periodLabel || "per month",
        description: p.description || "",
        detailsText: Array.isArray(p.details) ? p.details.join("\n") : "",
        featured: Boolean(p.featured),
        active: Boolean(p.active),
        displayOrder: p.displayOrder ?? 0,
      };
    });
    setPricingDrafts(drafts);
  }, []);

  const loadDiagnostics = useCallback(async () => {
    const data = await getAdminDiagnostics();
    setDiagnostics(data);
  }, []);

  const refreshActiveTab = useCallback(async () => {
    try {
      if (activeTab === "overview") {
        await Promise.all([loadOverview(), loadServer()]);
      } else if (activeTab === "users") {
        await loadUsers();
      } else if (activeTab === "database") {
        await loadDatabase(selectedTable, tablePage);
      } else if (activeTab === "server") {
        await loadServer();
      } else if (activeTab === "pricing") {
        await loadPricing();
      } else if (activeTab === "diagnostics") {
        await loadDiagnostics();
      }
    } catch (err) {
      notify(
        "error",
        err.response?.data?.message || err.message || "Failed to load admin telemetry"
      );
    }
  }, [
    activeTab,
    loadOverview,
    loadServer,
    loadUsers,
    loadDatabase,
    selectedTable,
    tablePage,
    loadPricing,
    loadDiagnostics,
  ]);

  useEffect(() => {
    refreshActiveTab();
  }, [refreshActiveTab]);

  // Real-time polling for Server Capability / Overview / Diagnostics
  useEffect(() => {
    if (!autoRefresh) return undefined;
    const pollMs = activeTab === "server" ? 3000 : 8000;
    const id = setInterval(() => {
      if (activeTab === "server") loadServer().catch(() => {});
      else if (activeTab === "overview") {
        loadOverview().catch(() => {});
        loadServer().catch(() => {});
      } else if (activeTab === "diagnostics") {
        loadDiagnostics().catch(() => {});
      } else if (activeTab === "database") {
        loadDatabase(selectedTable, tablePage).catch(() => {});
      }
    }, pollMs);
    return () => clearInterval(id);
  }, [
    autoRefresh,
    activeTab,
    loadServer,
    loadOverview,
    loadDiagnostics,
    loadDatabase,
    selectedTable,
    tablePage,
  ]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.email?.toLowerCase().includes(q) ||
        u.planName?.toLowerCase().includes(q) ||
        u.role?.toLowerCase().includes(q)
    );
  }, [users, userSearch]);

  const handleGrantSubmit = async (e) => {
    e.preventDefault();
    if (!grantTarget) return;
    setBusyAction(true);
    try {
      await grantUserFreeAccess(grantTarget.id, {
        durationAmount: Number(grantForm.durationAmount),
        durationUnit: grantForm.durationUnit,
        customUntil: grantForm.customUntil || null,
        planName: grantForm.planName,
        note: grantForm.note,
      });
      notify("success", `Granted free access to ${grantTarget.email}`);
      setGrantTarget(null);
      await loadUsers();
    } catch (err) {
      notify("error", err.response?.data?.message || "Failed to grant access");
    } finally {
      setBusyAction(false);
    }
  };

  const handleRevoke = async (user) => {
    setBusyAction(true);
    try {
      await revokeUserFreeAccess(user.id);
      notify("success", `Revoked free access for ${user.email}`);
      await loadUsers();
    } catch (err) {
      notify("error", err.response?.data?.message || "Failed to revoke access");
    } finally {
      setBusyAction(false);
    }
  };

  const handleToggleActive = async (user) => {
    setBusyAction(true);
    try {
      await toggleUserStatus(user.id, !user.active);
      notify(
        "success",
        `${user.email} is now ${!user.active ? "Active" : "Suspended"}`
      );
      await loadUsers();
    } catch (err) {
      notify("error", err.response?.data?.message || "Failed to update status");
    } finally {
      setBusyAction(false);
    }
  };

  const handleSavePricing = async (planId) => {
    const draft = pricingDrafts[planId];
    if (!draft) return;
    setBusyAction(true);
    try {
      await updateAdminPricing(planId, {
        name: draft.name,
        badge: draft.badge,
        priceInr: Number(draft.priceInr),
        periodLabel: draft.periodLabel,
        description: draft.description,
        details: draft.detailsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        featured: draft.featured,
        active: draft.active,
        displayOrder: Number(draft.displayOrder),
      });
      notify("success", `Updated pricing plan "${draft.name}" (live on /pricing)`);
      await loadPricing();
    } catch (err) {
      notify("error", err.response?.data?.message || "Failed to update pricing");
    } finally {
      setBusyAction(false);
    }
  };

  const handleClearDiagnostics = async () => {
    setBusyAction(true);
    try {
      await clearAdminDiagnostics();
      notify("success", "Cleared stored diagnostic logs");
      await loadDiagnostics();
    } catch (err) {
      notify("error", err.response?.data?.message || "Failed to clear logs");
    } finally {
      setBusyAction(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  const verdictStyle = (status) => {
    if (status === "OPTIMAL" || status === "OK" || status === "UP") {
      return "border-emerald-500/40 bg-emerald-500/10 text-emerald-300";
    }
    if (status === "MODERATE" || status === "WARN") {
      return "border-amber-500/40 bg-amber-500/10 text-amber-300";
    }
    return "border-rose-500/40 bg-rose-500/10 text-rose-300";
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col">
      {/* Top Command Header */}
      <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#0B1120]/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500 via-sky-500 to-indigo-600 flex items-center justify-center font-bold text-white shadow-lg shadow-cyan-500/20">
              EA
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  Ecom Analytics <span className="text-cyan-400">Admin Console</span>
                </h1>
                {serverMetrics && (
                  <span
                    className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${verdictStyle(
                      serverMetrics.capacityStatus
                    )}`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse"></span>
                    {serverMetrics.capacityStatus}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Signed in as <span className="text-slate-200">{adminEmail}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAutoRefresh((v) => !v)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                autoRefresh
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "border-slate-700 bg-slate-900 text-slate-400"
              }`}
            >
              {autoRefresh ? "● Live Auto-Refresh ON" : "○ Auto-Refresh OFF"}
            </button>
            <button
              type="button"
              onClick={refreshActiveTab}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-500/60"
            >
              Refresh Now
            </button>
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
            >
              Seller View
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl bg-rose-600/90 hover:bg-rose-500 px-3.5 py-1.5 text-xs font-semibold text-white"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pb-3 flex gap-2 overflow-x-auto">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/20"
                    : "border border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white hover:border-slate-700"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 pt-4">
          <div
            className={`rounded-2xl border px-4 py-3 text-xs sm:text-sm font-medium ${
              toast.type === "error"
                ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
            }`}
          >
            {toast.text}
          </div>
        </div>
      )}

      {/* Content */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 py-6 space-y-6">
        {/* ==================== TAB 1: OVERVIEW ==================== */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Users"
                value={overview?.totalUsers ?? "—"}
                sub={`${overview?.activeFreeAccessUsers ?? 0} active trials • ${
                  overview?.expiredUsers ?? 0
                } expired`}
                accent="cyan"
              />
              <StatCard
                title="Orders & Settlements"
                value={overview?.totalOrders ?? "—"}
                sub={`${overview?.totalSettlementEntries ?? 0} settlement rows • ${
                  overview?.distinctSkus ?? 0
                } SKUs`}
                accent="indigo"
              />
              <StatCard
                title="Project Revenue & Profit"
                value={formatInr(overview?.totalRevenue)}
                sub={`Net Profit: ${formatInr(overview?.totalProfit)} (${Number(
                  overview?.profitMargin || 0
                ).toFixed(1)}%)`}
                accent="emerald"
              />
              <StatCard
                title="Website Problems Logged"
                value={overview?.recentErrorsCount ?? 0}
                sub={`${overview?.recentWarningsCount ?? 0} warnings • SKU Costs: ${
                  overview?.totalSkuCosts ?? 0
                }`}
                accent="amber"
              />
            </div>

            {/* Live Server & DB Snapshot Card */}
            {serverMetrics && (
              <div className="rounded-3xl border border-slate-800 bg-[#0B1120] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      Live Infrastructure &amp; Capacity Snapshot
                    </h2>
                    <p className="text-xs text-slate-400">
                      {serverMetrics.capacitySummary}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${verdictStyle(
                      serverMetrics.capacityStatus
                    )}`}
                  >
                    {serverMetrics.capacityStatus}
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                    <p className="text-slate-400">JVM Heap Usage</p>
                    <p className="mt-1 text-lg font-bold text-cyan-300">
                      {serverMetrics.heapUsedMb} / {serverMetrics.heapMaxMb} MB (
                      {serverMetrics.heapUsagePct}%)
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                    <p className="text-slate-400">TiDB Cloud Latency</p>
                    <p className="mt-1 text-lg font-bold text-emerald-300">
                      {serverMetrics.dbStatus === "UP"
                        ? `${serverMetrics.dbLatencyMs} ms`
                        : "DOWN"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                    <p className="text-slate-400">CPU &amp; Threads</p>
                    <p className="mt-1 text-lg font-bold text-violet-300">
                      {serverMetrics.cpuCores} Cores • {serverMetrics.activeThreads} Threads
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                    <p className="text-slate-400">Server Uptime</p>
                    <p className="mt-1 text-lg font-bold text-white">
                      {serverMetrics.uptimeFormatted}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 2: USERS & FREE ACCESS ==================== */}
        {activeTab === "users" && (
          <div className="rounded-3xl border border-slate-800 bg-[#0B1120] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">
                  User Access &amp; Free Trial Control
                </h2>
                <p className="text-xs text-slate-400">
                  Grant any user free access for a fixed duration (hours, days, months, or exact date) or revoke anytime.
                </p>
              </div>
              <input
                type="text"
                placeholder="Search by email, plan, role…"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="max-w-xs !bg-slate-900 !border-slate-700 !text-slate-100 !placeholder-slate-500 !py-2 !text-xs"
              />
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/90 text-slate-400 uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Plan</th>
                    <th className="px-4 py-3">Access Status</th>
                    <th className="px-4 py-3">Valid Until</th>
                    <th className="px-4 py-3 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-900/50">
                      <td className="px-4 py-3 text-slate-400 font-mono">#{u.id}</td>
                      <td className="px-4 py-3 font-medium text-white">
                        <div>{u.email}</div>
                        {u.accessNote && (
                          <div className="text-[11px] text-slate-500">{u.accessNote}</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            u.role === "ADMIN"
                              ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                              : "bg-slate-800 text-slate-300"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-300">{u.planName}</td>
                      <td className="px-4 py-3">
                        {!u.active ? (
                          <span className="rounded-full bg-rose-500/15 border border-rose-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                            Suspended
                          </span>
                        ) : u.role === "ADMIN" ? (
                          <span className="rounded-full bg-cyan-500/15 border border-cyan-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
                            Unlimited Admin
                          </span>
                        ) : u.freeAccessActive ? (
                          <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                            Active ({u.remainingDays}d / {u.remainingHours}h left)
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                            Expired
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-400">
                        {u.role === "ADMIN" ? "Never" : formatDateTime(u.freeAccessUntil)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {u.role !== "ADMIN" && (
                          <div className="inline-flex flex-wrap justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setGrantTarget(u);
                                setGrantForm({
                                  durationAmount: 7,
                                  durationUnit: "DAYS",
                                  customUntil: "",
                                  planName: "Pro Trial (Admin Granted)",
                                  note: "",
                                });
                              }}
                              className="rounded-lg bg-cyan-600 hover:bg-cyan-500 px-2.5 py-1 text-[11px] font-semibold text-white"
                            >
                              Grant Free Access
                            </button>
                            <button
                              type="button"
                              disabled={busyAction}
                              onClick={() => handleRevoke(u)}
                              className="rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold text-amber-300"
                            >
                              Revoke
                            </button>
                            <button
                              type="button"
                              disabled={busyAction}
                              onClick={() => handleToggleActive(u)}
                              className="rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-200"
                            >
                              {u.active ? "Disable" : "Enable"}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                        No users match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: LIVE DATABASE EXPLORER ==================== */}
        {activeTab === "database" && (
          <div className="space-y-5">
            <div className="rounded-3xl border border-slate-800 bg-[#0B1120] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Live TiDB Cloud Database Explorer
                  </h2>
                  <p className="text-xs text-slate-400">
                    Connected DB:{" "}
                    <span className="text-cyan-400 font-semibold">
                      {dbOverview?.databaseName || "ecom_analytics"}
                    </span>{" "}
                    • Engine: {dbOverview?.databaseVersion || "TiDB MySQL"}
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {(dbOverview?.tables || []).map((t) => {
                  const isSel = selectedTable === t.tableName;
                  return (
                    <button
                      key={t.tableName}
                      type="button"
                      onClick={() => {
                        setSelectedTable(t.tableName);
                        setTablePage(0);
                      }}
                      className={`rounded-2xl border p-3.5 text-left transition ${
                        isSel
                          ? "border-cyan-500 bg-cyan-500/10"
                          : "border-slate-800 bg-slate-900/70 hover:border-slate-700"
                      }`}
                    >
                      <p className="text-xs font-semibold text-slate-200 truncate">
                        {t.tableName}
                      </p>
                      <p className="mt-1 text-xl font-bold text-cyan-300">
                        {t.rowCount}
                      </p>
                      <p className="text-[11px] text-slate-500">rows stored</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-[#0B1120] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-white">
                  Table Records: <code className="text-cyan-400">{selectedTable}</code> (
                  {tableData?.totalRows ?? 0} total)
                </h3>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    disabled={tablePage === 0}
                    onClick={() => setTablePage((p) => Math.max(0, p - 1))}
                    className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-200 disabled:opacity-40"
                  >
                    ← Prev
                  </button>
                  <span className="text-slate-400">Page {tablePage + 1}</span>
                  <button
                    type="button"
                    disabled={
                      !tableData ||
                      (tablePage + 1) * (tableData.size || 20) >= tableData.totalRows
                    }
                    onClick={() => setTablePage((p) => p + 1)}
                    className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-200 disabled:opacity-40"
                  >
                    Next →
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-slate-400">
                    <tr>
                      {(tableData?.columns || []).map((col) => (
                        <th key={col} className="px-3.5 py-2.5 whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {(tableData?.rows || []).map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/50">
                        {(tableData?.columns || []).map((col) => (
                          <td
                            key={col}
                            className="px-3.5 py-2.5 text-slate-300 max-w-[260px] truncate"
                            title={row[col] != null ? String(row[col]) : ""}
                          >
                            {row[col] != null ? String(row[col]) : "NULL"}
                          </td>
                        ))}
                      </tr>
                    ))}
                    {(!tableData?.rows || tableData.rows.length === 0) && (
                      <tr>
                        <td
                          colSpan={Math.max(1, tableData?.columns?.length || 1)}
                          className="px-4 py-8 text-center text-slate-500"
                        >
                          No rows stored in `{selectedTable}` yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 4: SERVER CAPABILITY ==================== */}
        {activeTab === "server" && serverMetrics && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-800 bg-[#0B1120] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Real-Time Server Capability &amp; Resource Monitor
                  </h2>
                  <p className="text-xs text-slate-400">
                    {serverMetrics.osName} • Java {serverMetrics.javaVersion} •{" "}
                    {serverMetrics.capacitySummary}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-3.5 py-1 text-xs font-bold ${verdictStyle(
                    serverMetrics.capacityStatus
                  )}`}
                >
                  {serverMetrics.capacityStatus}
                </span>
              </div>

              {/* Heap Progress Bar */}
              <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300 font-medium">
                    JVM Heap Memory ({serverMetrics.heapUsedMb} MB /{" "}
                    {serverMetrics.heapMaxMb} MB)
                  </span>
                  <span className="font-bold text-cyan-300">
                    {serverMetrics.heapUsagePct}%
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      serverMetrics.heapUsagePct >= 85
                        ? "bg-rose-500"
                        : serverMetrics.heapUsagePct >= 65
                        ? "bg-amber-500"
                        : "bg-gradient-to-r from-cyan-500 to-emerald-400"
                    }`}
                    style={{ width: `${Math.min(100, serverMetrics.heapUsagePct)}%` }}
                  ></div>
                </div>
                <p className="mt-2 text-[11px] text-slate-400">
                  Committed Heap: {serverMetrics.heapCommittedMb} MB • Non-Heap:{" "}
                  {serverMetrics.nonHeapUsedMb} MB • Container Host RAM Free:{" "}
                  {serverMetrics.freePhysicalMemoryMb} /{" "}
                  {serverMetrics.totalPhysicalMemoryMb} MB
                </p>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                  <p className="text-slate-400">CPU Cores &amp; Load</p>
                  <p className="mt-1 text-xl font-bold text-white">
                    {serverMetrics.cpuCores} vCPU
                  </p>
                  <p className="mt-1 text-slate-400">
                    Process CPU:{" "}
                    {serverMetrics.processCpuLoadPct >= 0
                      ? `${serverMetrics.processCpuLoadPct}%`
                      : "N/A"}{" "}
                    • System:{" "}
                    {serverMetrics.systemCpuLoadPct >= 0
                      ? `${serverMetrics.systemCpuLoadPct}%`
                      : "N/A"}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                  <p className="text-slate-400">Live TiDB Database Ping</p>
                  <p className="mt-1 text-xl font-bold text-emerald-300">
                    {serverMetrics.dbStatus === "UP"
                      ? `${serverMetrics.dbLatencyMs} ms`
                      : "ERROR"}
                  </p>
                  <p className="mt-1 text-slate-400 truncate">
                    {serverMetrics.dbVersion}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                  <p className="text-slate-400">HikariCP Connection Pool</p>
                  <p className="mt-1 text-xl font-bold text-cyan-300">
                    {serverMetrics.hikariActiveConnections} /{" "}
                    {serverMetrics.hikariMaxPoolSize} Active
                  </p>
                  <p className="mt-1 text-slate-400">
                    Idle: {serverMetrics.hikariIdleConnections} • Waiting:{" "}
                    {serverMetrics.hikariThreadsAwaiting}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                  <p className="text-slate-400">Uptime &amp; JVM Threads</p>
                  <p className="mt-1 text-xl font-bold text-violet-300">
                    {serverMetrics.uptimeFormatted}
                  </p>
                  <p className="mt-1 text-slate-400">
                    Active: {serverMetrics.activeThreads} • Peak:{" "}
                    {serverMetrics.peakThreads}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 5: PRICING MANAGER ==================== */}
        {activeTab === "pricing" && (
          <div className="space-y-4">
            <div className="rounded-3xl border border-slate-800 bg-[#0B1120] p-6">
              <h2 className="text-lg font-bold text-white">
                Live Pricing Plan Manager
              </h2>
              <p className="text-xs text-slate-400">
                Changes saved here immediately update TiDB Cloud and the public <code>/pricing</code> page.
              </p>

              <div className="mt-6 grid gap-5 lg:grid-cols-2">
                {pricingPlans.map((plan) => {
                  const draft = pricingDrafts[plan.id] || {};
                  return (
                    <div
                      key={plan.id}
                      className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-cyan-400">
                          {plan.planKey}
                        </span>
                        <div className="flex items-center gap-3 text-xs">
                          <label className="flex items-center gap-1.5 text-slate-300">
                            <input
                              type="checkbox"
                              checked={Boolean(draft.featured)}
                              onChange={(e) =>
                                setPricingDrafts({
                                  ...pricingDrafts,
                                  [plan.id]: { ...draft, featured: e.target.checked },
                                })
                              }
                            />
                            Featured
                          </label>
                          <label className="flex items-center gap-1.5 text-slate-300">
                            <input
                              type="checkbox"
                              checked={Boolean(draft.active)}
                              onChange={(e) =>
                                setPricingDrafts({
                                  ...pricingDrafts,
                                  [plan.id]: { ...draft, active: e.target.checked },
                                })
                              }
                            />
                            Active
                          </label>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">
                            Plan Name
                          </label>
                          <input
                            type="text"
                            value={draft.name || ""}
                            onChange={(e) =>
                              setPricingDrafts({
                                ...pricingDrafts,
                                [plan.id]: { ...draft, name: e.target.value },
                              })
                            }
                            className="!bg-slate-950 !border-slate-700 !text-white !py-2 !text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">
                            Badge
                          </label>
                          <input
                            type="text"
                            value={draft.badge || ""}
                            onChange={(e) =>
                              setPricingDrafts({
                                ...pricingDrafts,
                                [plan.id]: { ...draft, badge: e.target.value },
                              })
                            }
                            className="!bg-slate-950 !border-slate-700 !text-white !py-2 !text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">
                            Price (INR ₹)
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={draft.priceInr ?? 0}
                            onChange={(e) =>
                              setPricingDrafts({
                                ...pricingDrafts,
                                [plan.id]: { ...draft, priceInr: e.target.value },
                              })
                            }
                            className="!bg-slate-950 !border-slate-700 !text-white !py-2 !text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">
                            Billing Period Label
                          </label>
                          <input
                            type="text"
                            value={draft.periodLabel || ""}
                            onChange={(e) =>
                              setPricingDrafts({
                                ...pricingDrafts,
                                [plan.id]: { ...draft, periodLabel: e.target.value },
                              })
                            }
                            className="!bg-slate-950 !border-slate-700 !text-white !py-2 !text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">
                          Description
                        </label>
                        <input
                          type="text"
                          value={draft.description || ""}
                          onChange={(e) =>
                            setPricingDrafts({
                              ...pricingDrafts,
                              [plan.id]: { ...draft, description: e.target.value },
                            })
                          }
                          className="!bg-slate-950 !border-slate-700 !text-white !py-2 !text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">
                          Features (one per line)
                        </label>
                        <textarea
                          rows={4}
                          value={draft.detailsText || ""}
                          onChange={(e) =>
                            setPricingDrafts({
                              ...pricingDrafts,
                              [plan.id]: { ...draft, detailsText: e.target.value },
                            })
                          }
                          className="!bg-slate-950 !border-slate-700 !text-white !py-2 !text-xs"
                        />
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={() => handleSavePricing(plan.id)}
                          className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:from-cyan-400 hover:to-indigo-500"
                        >
                          Save Plan Changes
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 6: WEBSITE DIAGNOSTICS ==================== */}
        {activeTab === "diagnostics" && diagnostics && (
          <div className="space-y-5">
            <div className="rounded-3xl border border-slate-800 bg-[#0B1120] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Website Health &amp; Problem Finder
                  </h2>
                  <p className="text-xs text-slate-400">
                    Total Requests: {diagnostics.totalRequests} • Errors:{" "}
                    {diagnostics.errorRequests} • Slow Calls (&gt;1.5s):{" "}
                    {diagnostics.slowRequests} • Avg Latency:{" "}
                    {diagnostics.averageLatencyMs}ms
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={handleClearDiagnostics}
                  className="rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 px-3.5 py-2 text-xs font-semibold text-rose-300"
                >
                  Clear Log History
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {(diagnostics.healthChecks || []).map((hc) => (
                  <div
                    key={hc.name}
                    className={`rounded-2xl border p-4 text-xs ${verdictStyle(hc.status)}`}
                  >
                    <p className="font-bold">{hc.name}</p>
                    <p className="mt-1 opacity-90">{hc.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-[#0B1120] p-6 space-y-4">
              <h3 className="text-sm font-bold text-white">
                Recent Frontend &amp; Backend Issues ({(diagnostics.logs || []).length})
              </h3>
              <div className="overflow-x-auto rounded-2xl border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-slate-400">
                    <tr>
                      <th className="px-3.5 py-2.5">Time</th>
                      <th className="px-3.5 py-2.5">Source</th>
                      <th className="px-3.5 py-2.5">Severity</th>
                      <th className="px-3.5 py-2.5">Endpoint / Route</th>
                      <th className="px-3.5 py-2.5">Status</th>
                      <th className="px-3.5 py-2.5">Message &amp; Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {(diagnostics.logs || []).map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-900/50">
                        <td className="px-3.5 py-2.5 whitespace-nowrap text-slate-400">
                          {formatDateTime(entry.createdAt)}
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-cyan-300">
                          {entry.source}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${verdictStyle(
                              entry.severity
                            )}`}
                          >
                            {entry.severity}
                          </span>
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-slate-200">
                          {entry.method} {entry.path}
                        </td>
                        <td className="px-3.5 py-2.5 text-slate-300">
                          {entry.statusCode ?? "—"}
                          {entry.durationMs ? ` (${entry.durationMs}ms)` : ""}
                        </td>
                        <td className="px-3.5 py-2.5 text-slate-300">
                          <div>{entry.message}</div>
                          {entry.detail && (
                            <div className="text-[11px] text-slate-500">
                              {entry.detail}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                    {(!diagnostics.logs || diagnostics.logs.length === 0) && (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-emerald-400">
                          No errors or slow requests recorded — website is running cleanly!
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "ritron-learning" && (
          <AdminRitronLearningTab onNotify={notify} />
        )}

        {activeTab === "seller-hub" && (
          <AdminSellerHubTab notify={notify} />
        )}
      </main>

      {/* ==================== GRANT FREE ACCESS MODAL ==================== */}
      {grantTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-slate-700 bg-[#0F172A] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                Grant Free Access
              </h3>
              <button
                type="button"
                onClick={() => setGrantTarget(null)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-400">
              User: <span className="text-cyan-300 font-semibold">{grantTarget.email}</span>
            </p>

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-2">
              {[
                { label: "24 Hours", amount: 24, unit: "HOURS" },
                { label: "3 Days", amount: 3, unit: "DAYS" },
                { label: "7 Days", amount: 7, unit: "DAYS" },
                { label: "14 Days", amount: 14, unit: "DAYS" },
                { label: "30 Days", amount: 30, unit: "DAYS" },
                { label: "3 Months", amount: 3, unit: "MONTHS" },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    setGrantForm({
                      ...grantForm,
                      durationAmount: preset.amount,
                      durationUnit: preset.unit,
                      customUntil: "",
                    })
                  }
                  className="rounded-lg border border-slate-700 bg-slate-900 hover:border-cyan-500 px-2.5 py-1 text-[11px] font-medium text-slate-200"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleGrantSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Duration</label>
                  <input
                    type="number"
                    min="1"
                    value={grantForm.durationAmount}
                    onChange={(e) =>
                      setGrantForm({ ...grantForm, durationAmount: e.target.value })
                    }
                    className="!bg-slate-950 !border-slate-700 !text-white !py-2 !text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Unit</label>
                  <select
                    value={grantForm.durationUnit}
                    onChange={(e) =>
                      setGrantForm({ ...grantForm, durationUnit: e.target.value })
                    }
                    className="!bg-slate-950 !border-slate-700 !text-white !py-2 !text-xs"
                  >
                    <option value="HOURS">Hours</option>
                    <option value="DAYS">Days</option>
                    <option value="MONTHS">Months</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">
                  Or Exact Expiry Date &amp; Time (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={grantForm.customUntil}
                  onChange={(e) =>
                    setGrantForm({ ...grantForm, customUntil: e.target.value })
                  }
                  className="!bg-slate-950 !border-slate-700 !text-white !py-2 !text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Plan Label</label>
                <input
                  type="text"
                  value={grantForm.planName}
                  onChange={(e) =>
                    setGrantForm({ ...grantForm, planName: e.target.value })
                  }
                  className="!bg-slate-950 !border-slate-700 !text-white !py-2 !text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Admin Note (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Extended promo access"
                  value={grantForm.note}
                  onChange={(e) =>
                    setGrantForm({ ...grantForm, note: e.target.value })
                  }
                  className="!bg-slate-950 !border-slate-700 !text-white !py-2 !text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setGrantTarget(null)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 py-2 font-semibold text-white"
                >
                  {busyAction ? "Saving…" : "Confirm Free Access"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, sub, accent = "cyan" }) {
  const accentMap = {
    cyan: "border-cyan-500/30 from-cyan-500/10 to-slate-900 text-cyan-300",
    indigo: "border-indigo-500/30 from-indigo-500/10 to-slate-900 text-indigo-300",
    emerald: "border-emerald-500/30 from-emerald-500/10 to-slate-900 text-emerald-300",
    amber: "border-amber-500/30 from-amber-500/10 to-slate-900 text-amber-300",
  };
  return (
    <div
      className={`rounded-3xl border bg-gradient-to-br p-5 ${
        accentMap[accent] || accentMap.cyan
      }`}
    >
      <p className="text-xs font-medium text-slate-400">{title}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
      <p className="mt-1.5 text-[11px] text-slate-400">{sub}</p>
    </div>
  );
}

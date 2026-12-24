import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserCheck,
  ShieldCheck,
  CreditCard,
  Bell,
  SlidersHorizontal,
  RefreshCw,
  LogOut,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  PanelLeft,
} from "lucide-react";
import { fetchCurrentUser, fetchPublicPricing } from "../api/auth";
import { getToken, getUserAccess, isAdmin, logout } from "../utils/auth";
import { useUnifiedSidebarState } from "../components/layout/GlobalSidebar";
import {
  readGlobalPreferences,
  writeGlobalPreferences,
} from "../components/layout/SharedDesignTokens";

function parseJwtExpiry(token) {
  if (!token) return null;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = JSON.parse(atob(base64));
    if (!json.exp) return null;
    return new Date(json.exp * 1000).toLocaleString();
  } catch {
    return null;
  }
}

export default function GlobalSettingsPage() {
  const navigate = useNavigate();
  const { collapsed, setSidebarCollapsed } = useUnifiedSidebarState();
  const [profile, setProfile] = useState(null);
  const [accessInfo, setAccessInfo] = useState(() => getUserAccess());
  const [plans, setPlans] = useState([]);
  const [prefs, setPrefs] = useState(() => readGlobalPreferences());
  const [syncing, setSyncing] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const userEmail =
    profile?.email ||
    (typeof window !== "undefined" ? localStorage.getItem("userEmail") : "") ||
    "Not signed in";
  const adminUser = isAdmin();
  const sessionExpiry = parseJwtExpiry(getToken());

  const syncAccount = async (manual = false) => {
    setSyncing(true);
    setError("");
    if (manual) setNotice("");
    try {
      const [me, pricing] = await Promise.allSettled([
        fetchCurrentUser(),
        fetchPublicPricing(),
      ]);
      if (me.status === "fulfilled" && me.value) {
        setProfile(me.value);
        setAccessInfo({
          planName: me.value.planName,
          freeAccessUntil: me.value.freeAccessUntil,
          freeAccessActive: me.value.freeAccessActive,
          remainingDays: me.value.remainingDays,
          remainingHours: me.value.remainingHours,
        });
      } else if (me.status === "rejected") {
        setError("Unable to sync live account profile right now.");
      }
      if (pricing.status === "fulfilled" && Array.isArray(pricing.value)) {
        setPlans(pricing.value);
      }
      if (manual) {
        setNotice("Account profile and subscription status synced with backend.");
      }
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    syncAccount(false);
  }, []);

  const updatePref = (patch, label) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    writeGlobalPreferences(next);
    if (label) setNotice(label);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="space-y-6">
      {/* Global Settings Glass Header */}
      <div className="glass-panel-elevated p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-700 ring-1 ring-orange-200/80">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            Platform Preferences
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
            Global Account &amp; Workspace Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            Manage your Ecom Analytics account, active JWT security session, subscription tier, UI alerts, and sidebar display preferences.
          </p>
        </div>

        <button
          type="button"
          onClick={() => syncAccount(true)}
          disabled={syncing}
          className="inline-flex items-center gap-2 rounded-xl border border-orange-200/80 bg-white/85 px-4 py-2 text-xs font-semibold text-slate-800 hover:border-orange-300 hover:text-orange-700 shadow-xs transition"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin text-orange-600" : ""}`} />
          <span>{syncing ? "Syncing Account…" : "Sync Account Status"}</span>
        </button>
      </div>

      {notice && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-xs font-medium text-emerald-800">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="text-emerald-700 hover:text-emerald-900 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 1. Profile & Account */}
        <section className="glass-panel p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-orange-100/80">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-sm">
              <UserCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Profile &amp; Account</h2>
              <p className="text-xs text-slate-500">Verified backend identity (`GET /api/auth/me`)</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <InfoBox label="Registered Email" value={userEmail} />
            <InfoBox label="Account Role" value={profile?.role || (adminUser ? "ADMIN" : "USER")} />
            <InfoBox
              label="Account Status"
              value={profile?.active === false ? "Disabled" : "Active"}
              tone={profile?.active === false ? "rose" : "emerald"}
            />
            <InfoBox
              label="Access Note"
              value={profile?.accessNote || "Standard seller workspace"}
            />
          </div>
        </section>

        {/* 2. Security & Authentication */}
        <section className="glass-panel p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-orange-100/80">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Security &amp; Authentication</h2>
              <p className="text-xs text-slate-500">JWT bearer session &amp; seller tenant isolation</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <InfoBox label="Authentication Mode" value="JWT Bearer Token" tone="emerald" />
            <InfoBox label="Session Expiry" value={sessionExpiry || "Active token session"} />
          </div>

          <p className="rounded-2xl border border-orange-200/70 bg-orange-50/50 p-3 text-[11px] text-slate-600 leading-relaxed">
            <KeyRound className="inline h-3.5 w-3.5 text-orange-600 mr-1.5" />
            Self-service password updates are not exposed by `/api/auth`; contact platform support or your administrator if credentials require reset.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/80 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out of Current Session</span>
            </button>

            {adminUser && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:brightness-105 transition"
              >
                <span>Open Admin Console</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </section>

        {/* 3. Subscription & Billing */}
        <section className="glass-panel p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-orange-100/80">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-sm">
              <CreditCard className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Subscription &amp; Billing</h2>
              <p className="text-xs text-slate-500">Current plan status synced from backend</p>
            </div>
          </div>

          <div className="glass-pill rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-orange-600">
                Active Plan
              </p>
              <p className="text-base font-extrabold text-slate-900 mt-0.5">
                {accessInfo?.planName || "Free Trial"}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                {accessInfo?.remainingDays === -1
                  ? "Unlimited Admin Access"
                  : accessInfo?.freeAccessActive
                  ? `${accessInfo.remainingDays} day(s), ${accessInfo.remainingHours}h remaining`
                  : "Trial status verified on backend"}
              </p>
            </div>
            <Link
              to="/pricing"
              className="btn-shimmer inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-orange-500/20"
            >
              <span>View / Upgrade Plan</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {plans.length > 0 && (
            <div className="grid gap-2.5 sm:grid-cols-3 text-xs">
              {plans.slice(0, 3).map((plan) => (
                <div
                  key={plan.planKey || plan.name}
                  className="rounded-2xl border border-orange-200/70 bg-white/75 p-3"
                >
                  <p className="font-bold text-slate-900 truncate">{plan.name}</p>
                  <p className="text-sm font-extrabold text-orange-600 mt-0.5">
                    {plan.price || `₹${plan.priceInr ?? 0}`}
                  </p>
                  <p className="text-[11px] text-slate-500">{plan.period || plan.periodLabel}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. Notifications */}
        <section className="glass-panel p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-orange-100/80">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
              <Bell className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Notifications</h2>
              <p className="text-xs text-slate-500">Workspace browser alert &amp; confirmation preferences</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <ToggleRow
              title="Proactive Profit &amp; Margin Alert Banners"
              description="Show high-priority SKU loss and margin alert banners across your workspace."
              checked={prefs.showAlertBanners}
              onChange={(val) =>
                updatePref({ showAlertBanners: val }, "Workspace alert banner preference saved.")
              }
            />
            <ToggleRow
              title="CSV Upload &amp; PDF Export Confirmations"
              description="Display instant toast feedback after imports, recalculations, and report exports."
              checked={prefs.showActionToasts}
              onChange={(val) =>
                updatePref({ showActionToasts: val }, "Confirmation toast preference saved.")
              }
            />
          </div>

          <p className="text-[11px] text-slate-500">
            Saved locally per browser session. External email/webhook alerts are not enabled in the current backend.
          </p>
        </section>
      </div>

      {/* 5. General Preferences + Module Settings Separation */}
      <section className="glass-panel p-6 space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-orange-100/80">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-sm">
            <SlidersHorizontal className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">General Preferences</h2>
            <p className="text-xs text-slate-500">
              Global sidebar &amp; workspace behavior (separate from module-specific engines)
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3 text-xs">
          <div className="rounded-2xl border border-orange-200/70 bg-white/75 p-4 space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <PanelLeft className="h-4 w-4 text-orange-600" />
              <span>Sidebar Display Mode</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Toggle between expanded labels (`250px`) and compact icon rail (`72px`).
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setSidebarCollapsed(false);
                  setNotice("Sidebar set to expanded mode (250px).");
                }}
                className={`flex-1 rounded-xl py-2 font-semibold transition ${
                  !collapsed
                    ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-xs"
                    : "border border-orange-200/80 bg-white text-slate-700 hover:bg-orange-50"
                }`}
              >
                Expanded
              </button>
              <button
                type="button"
                onClick={() => {
                  setSidebarCollapsed(true);
                  setNotice("Sidebar set to compact icon mode (72px).");
                }}
                className={`flex-1 rounded-xl py-2 font-semibold transition ${
                  collapsed
                    ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-xs"
                    : "border border-orange-200/80 bg-white text-slate-700 hover:bg-orange-50"
                }`}
              >
                Collapsed
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-orange-200/70 bg-white/75 p-4 space-y-2.5">
            <label className="block font-bold text-slate-900">Default Workspace View</label>
            <p className="text-[11px] text-slate-500">
              Preferred landing view when signing in to Ecom Analytics.
            </p>
            <select
              value={prefs.defaultRoute}
              onChange={(e) =>
                updatePref(
                  { defaultRoute: e.target.value },
                  "Default workspace destination updated."
                )
              }
              className="!py-2 !rounded-xl text-xs"
            >
              <option value="/dashboard">Dashboard Overview (/dashboard)</option>
              <option value="/workspace">Seller Workspace Tools (/workspace)</option>
              <option value="/ritron">RITRON AI Assistant (/ritron)</option>
              <option value="/productiq">ProductIQ Research (/productiq)</option>
            </select>
          </div>

          <div className="rounded-2xl border border-orange-200/70 bg-white/75 p-4 space-y-2.5">
            <p className="font-bold text-slate-900">Module-Specific Settings</p>
            <p className="text-[11px] text-slate-500">
              Engine thresholds &amp; AI options live inside their dedicated modules:
            </p>
            <div className="flex flex-col gap-1.5">
              <Link
                to="/productiq/settings"
                className="inline-flex items-center justify-between rounded-xl border border-orange-200/80 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-orange-50 hover:text-orange-700 transition"
              >
                <span>ProductIQ Engine Settings</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/ritron"
                className="inline-flex items-center justify-between rounded-xl border border-orange-200/80 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-orange-50 hover:text-orange-700 transition"
              >
                <span>RITRON AI Preferences</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/seller-hub"
                className="inline-flex items-center justify-between rounded-xl border border-orange-200/80 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-orange-50 hover:text-orange-700 transition"
              >
                <span>Seller Hub Community Profile</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function InfoBox({ label, value, tone = "slate" }) {
  const toneCls =
    tone === "emerald"
      ? "text-emerald-700"
      : tone === "rose"
      ? "text-rose-700"
      : "text-slate-900";
  return (
    <div className="rounded-2xl border border-white/90 bg-white/75 px-3.5 py-2.5 shadow-2xs">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
      <p className={`mt-1 font-bold truncate ${toneCls}`} title={String(value)}>
        {value}
      </p>
    </div>
  );
}

function ToggleRow({ title, description, checked, onChange }) {
  return (
    <label className="flex items-start justify-between gap-4 rounded-2xl border border-orange-200/70 bg-white/75 p-3.5 cursor-pointer hover:bg-white transition">
      <div>
        <p className="font-bold text-slate-900">{title}</p>
        <p className="text-[11px] text-slate-500 mt-0.5">{description}</p>
      </div>
      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 accent-orange-500 rounded cursor-pointer"
      />
    </label>
  );
}

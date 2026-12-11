import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { adminLogin, checkHealth } from "../api/auth";

export default function AdminLogin() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    useLocation().search?.includes("expired=true")
      ? "Admin session expired. Please authenticate again."
      : ""
  );
  const [healthState, setHealthState] = useState({ status: "checking", attempt: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    checkHealth((state, data, attempt) => {
      if (!cancelled) setHealthState({ status: state, data, attempt });
    })
      .then((data) => {
        if (!cancelled) setHealthState({ status: "connected", data });
      })
      .catch((err) => {
        if (!cancelled) setHealthState({ status: "error", message: err?.message });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await adminLogin(formData);
      if (!res?.token) {
        throw new Error("Authentication succeeded but token was missing.");
      }
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Invalid admin credentials or insufficient privileges."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col justify-between">
      {/* Top Bar */}
      <header className="border-b border-slate-800/80 bg-[#0B1120]/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center font-bold text-white shadow-lg shadow-cyan-500/20">
              EA
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-white">
                Ecom Analytics <span className="text-cyan-400">Command</span>
              </p>
              <p className="text-[11px] text-slate-400">
                Platform Administration &amp; Live Infrastructure Console
              </p>
            </div>
          </div>

          <Link
            to="/login"
            className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-cyan-500/60 hover:text-white transition"
          >
            ← Seller Login
          </Link>
        </div>
      </header>

      {/* Main Auth Grid */}
      <main className="mx-auto w-full max-w-5xl px-4 py-12">
        <div className="grid overflow-hidden rounded-3xl border border-slate-800 bg-[#0D1526] shadow-2xl shadow-black/60 lg:grid-cols-2">
          {/* Left Command Info Panel */}
          <div className="relative overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-800 bg-gradient-to-br from-[#0F172A] via-[#0B1120] to-[#082F49]/60 p-8 sm:p-10 flex flex-col justify-between">
            <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl"></div>
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
                <span className="h-2 w-2 rounded-full bg-cyan-400"></span>
                Restricted Admin Access
              </span>
              <h1 className="mt-5 text-3xl font-bold tracking-tight text-white">
                Control Center &amp; Telemetry
              </h1>
              <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                Dedicated administrative portal for managing user trials, inspecting live TiDB Cloud tables, monitoring JVM/server capacity, updating pricing, and diagnosing live site issues.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
                  <p className="text-cyan-400 font-semibold">Access Grants</p>
                  <p className="mt-1 text-slate-400">Fixed-duration free seller trials</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
                  <p className="text-emerald-400 font-semibold">Live Database</p>
                  <p className="mt-1 text-slate-400">Real-time TiDB Cloud browser</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
                  <p className="text-violet-400 font-semibold">Server Metrics</p>
                  <p className="mt-1 text-slate-400">Heap, CPU, Threads &amp; Pool</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
                  <p className="text-amber-400 font-semibold">Error Radar</p>
                  <p className="mt-1 text-slate-400">Frontend &amp; API problem feed</p>
                </div>
              </div>
            </div>

            {/* Health Indicator */}
            <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/90 p-3.5 text-xs">
              {healthState.status === "checking" && (
                <span className="text-slate-400">Probing backend health…</span>
              )}
              {healthState.status === "waking" && (
                <span className="text-amber-300">
                  Waking Render instance (attempt {healthState.attempt}/6)…
                </span>
              )}
              {healthState.status === "connected" && (
                <span className="text-emerald-400 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
                  API &amp; TiDB Cloud Connected
                </span>
              )}
              {healthState.status === "error" && (
                <span className="text-rose-400">Backend unreachable right now</span>
              )}
            </div>
          </div>

          {/* Right Dark Login Form */}
          <div className="p-8 sm:p-10 flex flex-col justify-center">
            <h2 className="text-2xl font-bold text-white">Administrator Sign In</h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-400">
              Only accounts with the <code className="text-cyan-400">ADMIN</code> role are permitted.
            </p>

            {error && (
              <div className="mt-5 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="admin@ecomanalytics.com"
                  className="!bg-slate-900 !border-slate-700 !text-white !placeholder-slate-500 focus:!border-cyan-500 focus:!ring-cyan-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Admin Password
                </label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••••••"
                  className="!bg-slate-900 !border-slate-700 !text-white !placeholder-slate-500 focus:!border-cyan-500 focus:!ring-cyan-500/20"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-indigo-500 disabled:opacity-60"
              >
                {loading ? "Verifying Admin Credentials…" : "Enter Admin Command Center →"}
              </button>
            </form>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800/80 py-4 text-center text-xs text-slate-500">
        Ecom Analytics Admin Console • Protected by Role-Based JWT Auth
      </footer>
    </div>
  );
}
